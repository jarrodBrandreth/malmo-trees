# i18n

The app is in English and Swedish. English is the fallback. Translations come in two kinds that work differently:

| Kind        | Where                                                   | Loaded                                 | Used as                                 |
| ----------- | ------------------------------------------------------- | -------------------------------------- | --------------------------------------- |
| UI strings  | `en.ts`, `sv.ts` (edit by hand)                         | in the bundle, both languages          | `t.stats.total(n)`, keys checked by tsc |
| Data labels | `public/data/locales/{en,sv}.json` (made by the import) | fetched, current language only, cached | `treeLabel('category', 'deciduous')`    |

Both come from one hook: `const { t, treeLabel, lang, setLang } = useT()`.

Data labels are written in `scripts/trees/translations/` and split per language by `pnpm import:trees`. See `scripts/trees/README.md`. Until they load, or if a code has no label, `treeLabel` returns the code.

## Files

| Path                          | What it is                                                                                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `en.ts`                       | English UI strings. Also defines the `Messages` type every language must match.                                                                                                                          |
| `sv.ts`                       | Swedish UI strings, `satisfies Messages`.                                                                                                                                                                |
| `messages.ts`                 | All languages, the `Lang` type and the fallback.                                                                                                                                                         |
| `lang.ts`                     | Picks the language (saved choice → browser → English), saves it, sets `<html lang>`.                                                                                                                     |
| `I18nProvider.tsx`            | Holds the language, loads the data labels. Wraps `<App />` in `main.tsx`.                                                                                                                                |
| `context.ts`, `useT.ts`       | The context and its hook.                                                                                                                                                                                |
| `src/utils/load-tree-data.ts` | Fetches and caches the data labels; the version hashes come from the bundled `src/shared/tree-meta.json`. `?v=<localesVersion>` (a hash of the locale files) busts the browser cache when labels change. |

The page title in `index.html` is the brand name and does not change with the language.

## Add a UI string

Add the key to `en.ts`, then to `sv.ts`. tsc fails until every language has it. Use a function for plurals or inserted values.

## Add a language

1. Add `<lang>.ts` with `satisfies Messages`, and add it to `messages.ts`.
2. Add its name under `language` in every language file. The toggle shows it by itself.
3. Add it to `locales` in `scripts/trees/import.ts` and to the translation files, then run the import.
4. Check that the basemap has the language: `language_script_pairs` in `@protomaps/basemaps`.
