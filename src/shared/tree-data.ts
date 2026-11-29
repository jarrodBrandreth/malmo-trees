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
};

// Labels for coded values in one language: field key → code → label.
// e.g. { category: { deciduous: 'Lövträd' }, scientific_name: { 'Abies concolor': 'Coloradogran' } }
export type TreeLocale = Record<string, Record<string, string>>;

export const chunkFor = (id: number, chunkSize: number) =>
  Math.floor(id / chunkSize);
