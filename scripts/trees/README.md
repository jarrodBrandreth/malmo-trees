# Trees import

Turns the city's weekly tree export into map tiles, detail files and translation files for the client.

## Files

| Path                                | What it is                                                            |
| ----------------------------------- | --------------------------------------------------------------------- |
| `data/input/trad.geojson`           | Raw export from the city. Never edited by hand.                       |
| `translations/fields.json`          | Translations for the short lists (type, ground cover…). Edit by hand. |
| `translations/scientific_name.json` | Species: match key → clean name and English name. Edit by hand.       |
| `properties.ts`                     | Property map: output name, tile or details, translate or parse.       |
| `utils.ts`                          | `toMatchKey`, `toNumber`, `toIsoDate`.                                |
| `data/output/trees.geojson`         | Generated. Tile fields only. Input for tippecanoe.                    |

Generated for the client (never edit by hand, overwritten on every run):

| Path                               | What it is                                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `public/data/trees.pmtiles`        | Map tiles built from `data/output/trees.geojson`.                                              |
| `public/data/details/{n}.json`     | Detail chunks, `n = Math.floor(id / chunkSize)`, keyed by id.                                  |
| `public/data/locales/{sv,en}.json` | Code → label for every translated field.                                                       |
| `src/shared/tree-meta.json`        | `updated` (export date), `chunkSize` and version hashes for locales, details and stats.        |
| `public/data/stats.json`           | Total trees, records (oldest, widest trunk, with their details) and trees planted before 1900. |

Paths, `chunkFor`, the `under_investigation` code and the `tree-meta.json` type are shared with the client in `src/shared/tree-data.ts`. The chunk size is set in `import.ts` and written to `tree-meta.json`, which the client bundles at build time. It lives in `src/` because new data always ships with a new build; it's gitignored, so run the import before the first build.

App text (buttons, headings, vitality labels) lives in `src/i18n/`, not here. See `src/i18n/README.md`.

## Translation files

- `fields.json`: one section per output key (`category`, `ground_cover`, `origin`, `type`), each `code → { sv, en }`. `sv` is the exact text in the data and is used for matching.
- `scientific_name.json`: `matchKey → { scientificName, en }`. `scientificName` is the clean name and is the code written to the output. Swedish names come from `svenskt namn` in the data.

## Steps

1. Load the translation files and build lookups:
   - Swedish text → code for each field.
   - `toMatchKey(name)` → entry for scientific names.
2. For each tree:
   - Drop the third coordinate (always `0` or unreliable).
   - Turn placeholders (`nullValues` in `properties.ts`) into `null`.
   - Special case: scientific name `Okänd` and Swedish name `Artnamn under utredning` → `scientific_name: "under_investigation"`.
   - Rename properties, translate values into codes, run `parse`.
   - Split into tile fields and detail fields.
3. Collect the Swedish name for each `scientific_name` from `svenskt namn`.
4. Report problems (see Checks). If there are any, stop without writing anything.
5. Write `data/output/trees.geojson`, the detail chunks, the locale files, `stats.json` and `src/shared/tree-meta.json`.
   - Ties for a record go to the lowest id, so the output doesn't depend on the data's order.
   - A planting year of 0 is already `null` (see `toPlantingYear`), so it never counts as the oldest.
6. Build the tiles with `pnpm tiles:trees` (tippecanoe, installed separately):

   - `-l trees`: layer name, used as `source-layer` in the map style.
   - `-Z10 -z14`: zoom 10 (the map's `minZoom`) to 14. MapLibre stretches z14 up to the map's `maxZoom`.
   - `-r1 --drop-densest-as-needed`: keep every tree, and thin the densest areas only where a tile gets too big.
   - `--extend-zooms-if-still-dropping`: safety net if z14 tiles ever get too big.
   - `-x id`: drop the `id` property; it's already the feature id (`feature.id` in MapLibre).
   - `--force`: overwrite the old file.

## Checks

Nothing is written if any of these fail.

Stops straight away:

- No input file at `data/input/trad.geojson`.
- A file is not valid JSON (input or translations).
- The input is not a GeoJSON FeatureCollection.
- `fields.json` is missing a section, or an entry has no `sv`, or uses the same `sv` twice.
- `scientific_name.json` has an entry with no `scientificName`, or two entries with the same `scientificName`.
- A property in `properties.ts` is not in the data (has the city renamed it?).

Listed together at the end of the run:

- A tree with a missing or invalid `objnr`, or an `objnr` used by more than one tree.
- A tree that is not a point with coordinates.
- A value with no code in `fields.json`.
- A scientific name with no entry in `scientific_name.json`.
- A scientific name with more than one Swedish name.

Warning only (still writes): new properties in the data that the script doesn't use.

## Output fields

Tiles: `scientific_name`, `category`, `crown_diameter_m`. The tree id is the feature id.

Details: `type`, `vitality`, `ground_cover`, `origin`, `planting_year`, `trunk_diameter_cm`, `survey_date`.

`null` means no data.

## To update

1. Replace `data/input/trad.geojson` with the new export.
2. Run the script: `pnpm import:trees`.
3. Fix anything in the report by editing `translations/`, then run it again.
4. Build the tiles: `pnpm tiles:trees`.
