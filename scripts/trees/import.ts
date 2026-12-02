// Turns data/input/trad.geojson into tile GeoJSON, detail chunks and locale files.
// Run: pnpm import:trees
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { relative, resolve } from 'node:path';
import {
  HISTORIC_BEFORE_YEAR,
  UNDER_INVESTIGATION,
  chunkFor,
  treeDataPaths,
  treeMetaPath,
  type TreeDetails,
  type TreeLocale,
  type TreeMeta,
  type TreeRecord,
  type TreeRecordWithDetails,
  type TreeStats,
  type TreeTileProperties,
} from '#src/shared/tree-data.ts';
import { nullValues, properties } from './properties.ts';
import { toIsoDate, toMatchKey } from './utils.ts';

const dir = import.meta.dirname;
const inputFile = resolve(dir, 'data/input/trad.geojson');
const outputDir = resolve(dir, 'data/output');
const rootDir = resolve(dir, '../..');
const publicDir = resolve(rootDir, 'public');

// Trees per detail chunk. Written to meta.json; the client reads it from there.
const CHUNK_SIZE = 1000;

// Swedish text in the data that marks a name as under investigation
const UNDER_INVESTIGATION_SV = 'Artnamn under utredning';
// Decimals kept for coordinates in stats.json (6 ≈ 10 cm)
const COORD_DECIMALS = 6;
// Read from the data but not in the property map on purpose
const usedOutsideMap = new Set(['svenskt namn', 'timestamp']);

type Label = { sv?: string; en?: string };
type SpeciesEntry = { scientificName: string; en: string | null };

// ---------- Helpers ----------

const shortPath = (path: string) => relative(process.cwd(), path);

// Stops straight away: for problems in setup, files or translations
function stop(message: string): never {
  console.error(`Stopped: ${message}\nNothing was written.`);
  process.exit(1);
}

function readJson(path: string) {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    stop(`could not read ${shortPath(path)}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    stop(`${shortPath(path)} is not valid JSON (${(error as Error).message})`);
  }
}

// Collected during the run, reported together at the end: for problems in the data
const errors = new Map<string, number>();
const fail = (message: string) =>
  errors.set(message, (errors.get(message) ?? 0) + 1);

// ---------- Load translations ----------

const locales: Record<'sv' | 'en', TreeLocale> = { sv: {}, en: {} };
const codeBySv = new Map<string, Map<string, string>>(); // key → Swedish text → code
const species = new Map<string, SpeciesEntry>(); // match key → entry
const fields: Record<string, Record<string, Label>> = readJson(
  resolve(dir, 'translations/fields.json'),
);

for (const rule of Object.values(properties)) {
  if (!rule.translate) continue;
  locales.sv[rule.key] = {};
  locales.en[rule.key] = {};

  if (rule.key === 'scientific_name') {
    const dict = readJson(resolve(dir, 'translations/scientific_name.json'));
    const seenNames = new Map<string, string>(); // clean name → match key
    for (const [matchKey, entry] of Object.entries(dict) as [
      string,
      SpeciesEntry,
    ][]) {
      if (!entry?.scientificName)
        stop(`scientific_name.json: "${matchKey}" has no scientificName`);
      const other = seenNames.get(entry.scientificName);
      if (other) {
        stop(
          `scientific_name.json: "${entry.scientificName}" used by "${other}" and "${matchKey}"`,
        );
      }
      seenNames.set(entry.scientificName, matchKey);
      species.set(matchKey, entry);
      if (entry.en) locales.en.scientific_name[entry.scientificName] = entry.en;
    }
    continue;
  }

  const dict = fields[rule.key];
  if (!dict) stop(`fields.json: no "${rule.key}" section`);
  const lookup = new Map<string, string>();
  for (const [code, label] of Object.entries(dict)) {
    if (!label?.sv) stop(`fields.json: ${rule.key}."${code}" has no sv`);
    if (lookup.has(label.sv))
      stop(`fields.json: ${rule.key} uses "${label.sv}" twice`);
    lookup.set(label.sv, code);
    locales.sv[rule.key][code] = label.sv;
    if (label.en) locales.en[rule.key][code] = label.en;
  }
  codeBySv.set(rule.key, lookup);
}

// ---------- Load input ----------

if (!existsSync(inputFile)) {
  stop(
    `no input file at ${shortPath(inputFile)}. Put the city's export there and run again.`,
  );
}
const input = readJson(inputFile);
if (input?.type !== 'FeatureCollection' || !Array.isArray(input.features)) {
  stop(`${shortPath(inputFile)} is not a GeoJSON FeatureCollection`);
}

// Every mapped property must exist in the data; unknown ones are only a warning
const seenProperties = new Set<string>();
for (const feature of input.features) {
  for (const key of Object.keys(feature?.properties ?? {}))
    seenProperties.add(key);
}
const missingProperties = Object.keys(properties).filter(
  (key) => !seenProperties.has(key),
);
if (missingProperties.length) {
  stop(
    `property not found in the data: ${missingProperties.map((k) => `"${k}"`).join(', ')}. ` +
      'Has the city renamed it? Update properties.ts.',
  );
}
const newProperties = [...seenProperties].filter(
  (key) => !(key in properties) && !usedOutsideMap.has(key),
);
if (newProperties.length) {
  console.warn(
    `Warning: new properties in the data, not used: ${newProperties.map((k) => `"${k}"`).join(', ')}`,
  );
}

// ---------- Convert trees ----------

const clean = (v: unknown) => {
  if (typeof v !== 'string') return v ?? null;
  const s = v.trim();
  return nullValues.has(s) ? null : s;
};

function scientificName(raw: unknown, swedish: unknown): string | null {
  const name = clean(raw);
  if (name == null)
    return clean(swedish) === UNDER_INVESTIGATION_SV
      ? UNDER_INVESTIGATION
      : null;
  const entry = species.get(toMatchKey(String(name)));
  if (!entry) fail(`scientific name not in scientific_name.json: "${name}"`);
  return entry?.scientificName ?? null;
}

const isPoint = (geometry: any) =>
  geometry?.type === 'Point' &&
  Array.isArray(geometry.coordinates) &&
  Number.isFinite(geometry.coordinates[0]) &&
  Number.isFinite(geometry.coordinates[1]);

const tileFeatures: object[] = [];
const chunks = new Map<number, Record<number, object>>();
const seenIds = new Set<number>();
const swedishNames = new Map<string, Set<string>>(); // scientific_name → Swedish names
const timestamps = new Set<string>();

// ---------- Stats, collected per tree ----------

let oldest: TreeRecordWithDetails | null = null;
let widestTrunk: TreeRecordWithDetails | null = null;
const historic: TreeRecord[] = [];

const roundCoord = (v: number) => Number(v.toFixed(COORD_DECIMALS));

// The candidate wins if better, or if equal with a lower id
function pickRecord<T extends TreeRecord>(
  current: T | null,
  candidate: T,
  better: (a: number, b: number) => boolean,
) {
  if (!current) return candidate;
  if (better(candidate.value, current.value)) return candidate;
  if (candidate.value === current.value && candidate.id < current.id)
    return candidate;
  return current;
}

function collectStats(
  id: number,
  lngLat: [number, number],
  tileFields: Record<string, unknown>,
  details: Record<string, unknown>,
) {
  // The same fields as the tiles, minus the id
  const tile = {
    scientific_name: tileFields.scientific_name,
    category: tileFields.category,
    crown_diameter_m: tileFields.crown_diameter_m,
  } as TreeTileProperties;
  const tree = (value: number): TreeRecord => ({ id, lngLat, tile, value });
  const withDetails = (value: number): TreeRecordWithDetails => ({
    ...tree(value),
    details: details as TreeDetails,
  });

  const year = details.planting_year;
  if (typeof year === 'number') {
    oldest = pickRecord(oldest, withDetails(year), (a, b) => a < b);
    if (year < HISTORIC_BEFORE_YEAR) historic.push(tree(year));
  }

  const trunk = details.trunk_diameter_cm;
  if (typeof trunk === 'number' && trunk > 0)
    widestTrunk = pickRecord(widestTrunk, withDetails(trunk), (a, b) => a > b);
}

for (const feature of input.features) {
  const p = feature?.properties ?? {};

  const id = p.objnr;
  if (!Number.isInteger(id)) {
    fail('tree with missing or invalid objnr');
    continue;
  }
  if (seenIds.has(id)) {
    fail(`objnr used by more than one tree: ${id}`);
    continue;
  }
  seenIds.add(id);
  if (!isPoint(feature.geometry)) {
    fail(`tree ${id} is not a point with coordinates`);
    continue;
  }

  const tile: Record<string, unknown> = {};
  const details: Record<string, unknown> = {};

  for (const [source, rule] of Object.entries(properties)) {
    let value: unknown;
    // Text that fields.json lists keeps its code, even if it's in nullValues (like "Okänt")
    const listed =
      rule.translate && typeof p[source] === 'string'
        ? codeBySv.get(rule.key)?.get(p[source].trim())
        : undefined;
    if (rule.key === 'scientific_name') {
      value = scientificName(p[source], p['svenskt namn']);
    } else if (listed) {
      value = listed;
    } else {
      value = clean(p[source]);
      if (rule.parse) value = rule.parse(value);
      if (rule.translate && value != null) {
        const code = codeBySv.get(rule.key)!.get(String(value));
        if (!code) fail(`no code in fields.json ${rule.key} for "${value}"`);
        value = code ?? null;
      }
    }
    (rule.in === 'tile' ? tile : details)[rule.key] = value;
  }

  const name = tile.scientific_name as string | null;
  const swedish = clean(p['svenskt namn']);
  if (name && typeof swedish === 'string') {
    swedishNames.set(name, (swedishNames.get(name) ?? new Set()).add(swedish));
  }
  if (p.timestamp) timestamps.add(String(p.timestamp));

  const [lon, lat] = feature.geometry.coordinates; // third coordinate dropped
  tileFeatures.push({
    type: 'Feature',
    id,
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: tile,
  });

  const n = chunkFor(id, CHUNK_SIZE);
  let chunk = chunks.get(n);
  if (!chunk) chunks.set(n, (chunk = {}));
  chunk[id] = details;

  collectStats(id, [roundCoord(lon), roundCoord(lat)], tile, details);
}

// Oldest first, then lowest id
historic.sort((a, b) => a.value - b.value || a.id - b.id);

const stats: TreeStats = {
  totals: { trees: tileFeatures.length },
  records: { oldest, widestTrunk },
  historic,
};

for (const [name, names] of swedishNames) {
  if (names.size > 1)
    fail(`more than one Swedish name for "${name}": ${[...names].join(' | ')}`);
  else locales.sv.scientific_name[name] = [...names][0];
}

// ---------- Report ----------

if (errors.size) {
  console.error(
    `Stopped: ${errors.size} problem(s) in the data. Nothing was written.\n`,
  );
  for (const [message, count] of errors)
    console.error(`  ${message}  (${count} trees)`);
  process.exit(1);
}

// ---------- Write ----------

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  resolve(outputDir, 'trees.geojson'),
  JSON.stringify({ type: 'FeatureCollection', features: tileFeatures }),
);

rmSync(resolve(publicDir, treeDataPaths.detailsDir), {
  recursive: true,
  force: true,
});
mkdirSync(resolve(publicDir, treeDataPaths.detailsDir), { recursive: true });
// One hash over every detail chunk, for the same reason as the locales below:
// a change to the import can change the details without a new export date.
const detailsHash = createHash('sha256');
for (const [n, trees] of chunks) {
  const json = JSON.stringify(trees);
  writeFileSync(resolve(publicDir, treeDataPaths.details(n)), json);
  detailsHash.update(`${n}\n${json}\n`);
}

mkdirSync(resolve(publicDir, treeDataPaths.localesDir), { recursive: true });
// One hash over every locale file: it changes whenever any label changes,
// even when the city's export date stays the same.
const localesHash = createHash('sha256');
for (const [lang, locale] of Object.entries(locales)) {
  const json = JSON.stringify(locale);
  writeFileSync(resolve(publicDir, treeDataPaths.locale(lang)), json);
  localesHash.update(`${lang}\n${json}\n`);
}

const statsJson = JSON.stringify(stats);
writeFileSync(resolve(publicDir, treeDataPaths.stats), statsJson);

const meta: TreeMeta = {
  updated: toIsoDate([...timestamps].sort().at(-1)),
  chunkSize: CHUNK_SIZE,
  localesVersion: localesHash.digest('hex').slice(0, 12),
  detailsVersion: detailsHash.digest('hex').slice(0, 12),
  statsVersion: createHash('sha256')
    .update(statsJson)
    .digest('hex')
    .slice(0, 12),
};
writeFileSync(resolve(rootDir, treeMetaPath), JSON.stringify(meta, null, 2));

console.log(
  `Wrote ${tileFeatures.length} trees, ${chunks.size} detail chunks, locales for ${Object.keys(locales).join(', ')}, ` +
    `stats (${historic.length} trees before ${HISTORIC_BEFORE_YEAR}).`,
);
