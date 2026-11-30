import { toIsoDate, toNumber, toPlantingYear, zeroToNull } from './utils.ts';

// Maps each property in trad.geojson to its output name and where it goes.
// tile:    written to the GeoJSON used for the PMTiles
// details: written to the detail chunks (keyed by id)
// translate: the value is looked up and becomes its code
//            scientific_name → ./translations/scientific_name.json (match key → clean name)
//            everything else → ./translations/fields.json, section <key>
// Properties not listed here are dropped.

type Target = 'tile' | 'details';

export type PropertyRule = {
  key: string;
  in: Target;
  translate?: boolean;
  parse?: (value: unknown) => unknown;
};

export const properties: Record<string, PropertyRule> = {
  objnr: { key: 'id', in: 'tile' },
  'vetenskapligt namn': { key: 'scientific_name', in: 'tile', translate: true },
  kategori: { key: 'category', in: 'tile', translate: true },
  krondiameter: { key: 'crown_diameter_m', in: 'tile', parse: zeroToNull },

  typ: { key: 'type', in: 'details', translate: true },
  vitalitet: { key: 'vitality', in: 'details', parse: toNumber },
  marktäckning: { key: 'ground_cover', in: 'details', translate: true },
  ursprung: { key: 'origin', in: 'details', translate: true },
  planteringsår: { key: 'planting_year', in: 'details', parse: toPlantingYear },
  stamdiameter: { key: 'trunk_diameter_cm', in: 'details', parse: zeroToNull },
  inventeringsdatum: { key: 'survey_date', in: 'details', parse: toIsoDate },
};

// Not in the map on purpose:
// 'svenskt namn' – collected per species into the Swedish locale file
// 'timestamp'    – same for every tree; store once with the output, not per tree

// Values that mean "no data" and become null.
// Exception: a translated field keeps one of these if fields.json lists it
// (category and origin list "Okänt", so the city's "unknown" stays apart from empty cells).
export const nullValues = new Set(['Okänd', 'Okänt', 'Ingen uppgift', '']);
