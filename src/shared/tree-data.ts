// The format of the generated tree data in public/data and src/shared/tree-meta.json.
// Shared by the import script (scripts/trees/import.ts) and the client.

// Paths relative to public/
export const treeDataPaths = {
  stats: 'data/stats.json',
  tiles: 'data/trees.pmtiles',
  detailsDir: 'data/details',
  details: (chunk: number) => `data/details/${chunk}.json`,
  localesDir: 'data/locales',
  locale: (lang: string) => `data/locales/${lang}.json`,
};

// Relative to the repo root. Bundled into the app, not served from public/:
// new data always ships with a new build. Gitignored, so run the import before the first build.
export const treeMetaPath = 'src/shared/tree-meta.json';

// scientific_name code for trees whose name the city is still investigating
export const UNDER_INVESTIGATION = 'under_investigation';

export type TreeMeta = {
  updated: string | null; // ISO date of the city's export
  chunkSize: number;
  localesVersion: string; // hash of the locale files, added to their URLs as ?v=
  detailsVersion: string; // hash of the detail chunks, added to their URLs as ?v=
  statsVersion: string; // hash of stats.json, added to its URL as ?v=
};

// Trees planted before this year are listed in TreeStats.historic
export const HISTORIC_BEFORE_YEAR = 1900;

// One tree in stats.json: enough to open its panel and fly there
// without the map tiles. id loads its details.
export type TreeRecord = {
  id: number;
  lngLat: [number, number];
  tile: TreeTileProperties;
  value: number; // planting year, or trunk diameter in cm
};

// A record tree also carries its details, so its panel opens with every row
// filled in, without loading a detail chunk.
export type TreeRecordWithDetails = TreeRecord & { details: TreeDetails };

// Stats over all trees, worked out by the import.
// Ties go to the lowest id, so the result doesn't depend on the data's order.
export type TreeStats = {
  totals: {
    trees: number;
  };
  records: {
    oldest: TreeRecordWithDetails | null; // earliest planting year
    widestTrunk: TreeRecordWithDetails | null; // widest trunk diameter
  };
  // Trees planted before HISTORIC_BEFORE_YEAR, oldest first.
  // value is the planting year.
  historic: TreeRecord[];
};

// One tree's fields in the map tiles. null means no data.
export type TreeTileProperties = {
  scientific_name: string | null; // or UNDER_INVESTIGATION
  category: string | null; // 'unknown' when the city wrote "Okänt"
  crown_diameter_m: number | null;
};

// One tree's fields in the detail chunks. null means no data.
// Coded fields hold a code; its label is in the locale files under the same key.
export type TreeDetails = {
  type: string | null;
  vitality: number | null; // 1 good, 2 moderate, 3 poor, 4 very poor
  ground_cover: string | null;
  origin: string | null; // 'unknown' when the city wrote "Okänt"
  planting_year: number | null;
  trunk_diameter_cm: number | null;
  survey_date: string | null; // ISO date
};

// One detail chunk: tree id → details
export type TreeDetailsChunk = Record<string, TreeDetails>;

// Labels for coded values in one language: field key → code → label.
// e.g. { category: { deciduous: 'Lövträd' }, scientific_name: { 'Abies concolor': 'Coloradogran' } }
export type TreeLocale = Record<string, Record<string, string>>;

export const chunkFor = (id: number, chunkSize: number) =>
  Math.floor(id / chunkSize);
