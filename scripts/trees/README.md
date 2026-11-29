# Trees import

Turns the city's weekly tree export into map tiles, detail files and translation files for the client.

## Files

| Path | What it is |
| --- | --- |
| `data/input/trad.geojson` | Raw export from the city. Never edited by hand. |
| `translations/fields.json` | Translations for the short lists (type, ground cover…). Edit by hand. |
| `translations/scientific_name.json` | Species: match key → clean name and English name. Edit by hand. |
| `properties.ts` | Property map: output name, tile or details, translate or parse. |
| `utils.ts` | `toMatchKey`, `toNumber`, `toIsoDate`. |
| `data/output/trees.geojson` | Generated. Tile fields only. Input for tippecanoe. |

Generated for the client (never edit by hand, overwritten on every run):

| Path | What it is |
| --- | --- |
| `public/data/trees.pmtiles` | Map tiles built from `data/output/trees.geojson`. |
| `public/data/details/{n}.json` | Detail chunks, `n = Math.floor(id / chunkSize)`, keyed by id. |
| `public/data/locales/{sv,en}.json` | Code → label for every translated field. |
| `public/data/meta.json` | `updated` (export date), `trees` (count) and `chunkSize`. |

Paths, `chunkFor`, the `under_investigation` code and the `meta.json` type are shared with the client in `src/shared/tree-data.ts`. The chunk size is set in `import.ts` and written to `meta.json`, which is where the client reads it.

App text (buttons, headings, vitality labels) lives in `src/locales/`, not here.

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
4. Write `data/output/trees.geojson`, the detail chunks, the locale files and `meta.json`.
5. Report, and stop with an error if there are any:
   - Values with no translation code.
   - Scientific names with no entry in `scientific_name.json`.
   - A scientific name with more than one Swedish name.
6. Build the tiles with tippecanoe (installed separately):

   ```sh
   tippecanoe -o public/data/trees.pmtiles -l trees -zg \
     --drop-densest-as-needed --extend-zooms-if-still-dropping --force \
     scripts/trees/data/output/trees.geojson
   ```

## Output fields

Tiles: `id`, `scientific_name`, `category`, `crown_diameter_m`.

Details: `type`, `vitality`, `ground_cover`, `origin`, `planting_year`, `trunk_diameter_cm`, `survey_date`.

`null` means no data.

## To update

1. Replace `data/input/trad.geojson` with the new export.
2. Run the script: `pnpm import:trees`.
3. Fix anything in the report by editing `translations/`, then run it again.
4. Run tippecanoe.
