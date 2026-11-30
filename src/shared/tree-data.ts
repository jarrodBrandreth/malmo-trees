// The format of the generated tree data in public/data.
// Shared by the import script (scripts/trees/import.ts) and the client.

// Paths relative to public/
export const treeDataPaths = {
  meta: 'data/meta.json',
  tiles: 'data/trees.pmtiles',
  detailsDir: 'data/details',
  details: (chunk: number) => `data/details/${chunk}.json`,
  localesDir: 'data/locales',
  locale: (lang: string) => `data/locales/${lang}.json`,
};

// scientific_name code for trees whose name the city is still investigating
export const UNDER_INVESTIGATION = 'under_investigation';

export type TreeMeta = {
  updated: string | null; // ISO date of the city's export
  trees: number;
  chunkSize: number;
  localesVersion: string; // hash of the locale files, added to their URLs as ?v=
  detailsVersion: string; // hash of the detail chunks, added to their URLs as ?v=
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
