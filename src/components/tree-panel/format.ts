// Turns tree values into the text the panel shows, in the current language.

import type { I18n } from '#src/i18n/context.ts';
import { UNDER_INVESTIGATION } from '#src/shared/tree-data.ts';

// value:   real data
// unknown: the city wrote "Okänd/Okänt" ("unknown")
// none:    no data (an empty cell or "Ingen uppgift")
// loading: the details are still on their way
export type Shown = {
  text: string;
  kind: 'value' | 'unknown' | 'none' | 'loading';
  vitality?: number; // 1–4, for the coloured dot
};

// Coded values whose label means the city doesn't know (see fields.json)
const UNKNOWN_CODE = 'unknown';

export function formatters({ lang, t, treeLabel }: I18n) {
  const none: Shown = { text: t.treePanel.noData, kind: 'none' };
  const value = (text: string): Shown => ({ text, kind: 'value' });

  return {
    loading: { text: '…', kind: 'loading' } as Shown,

    // Tree names: the common name is the title, the Latin name goes under it.
    name(scientificName: string | null) {
      if (scientificName == null) {
        return {
          title: { text: t.treePanel.unknownSpecies, kind: 'unknown' } as Shown,
          latin: null,
        };
      }
      const label = treeLabel('scientific_name', scientificName);
      // treeLabel gives back the code when there is no label: then the Latin name is the title.
      const hasLatin =
        scientificName !== UNDER_INVESTIGATION && label !== scientificName;
      return { title: value(label), latin: hasLatin ? scientificName : null };
    },

    coded(key: string, code: string | null | undefined): Shown {
      if (code == null) return none;
      const text = treeLabel(key, code);
      return { text, kind: code === UNKNOWN_CODE ? 'unknown' : 'value' };
    },

    vitality(level: number | null | undefined): Shown {
      if (level == null) return none;
      const labels: Record<number, string> = t.treePanel.vitality;
      return {
        text: labels[level] ?? String(level),
        kind: 'value',
        vitality: level,
      };
    },

    // No digit grouping: 2013, not "2 013".
    year: (year: number | null | undefined) =>
      year == null ? none : value(String(year)),

    // "8.5 m" in English, "8,5 m" in Swedish
    length: (amount: number | null | undefined, unit: 'meter' | 'centimeter') =>
      amount == null
        ? none
        : value(
            new Intl.NumberFormat(lang, {
              style: 'unit',
              unit,
              maximumFractionDigits: 1,
            }).format(amount),
          ),

    // "Nov 27, 2025" in English, "27 nov. 2025" in Swedish.
    // Read and written as UTC, so the day never shifts with the time zone.
    date(iso: string | null | undefined) {
      if (iso == null) return none;
      const [y, m, d] = iso.split('-').map(Number);
      return value(
        new Intl.DateTimeFormat(lang, {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(Date.UTC(y, m - 1, d)),
      );
    },
  };
}
