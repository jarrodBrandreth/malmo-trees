// UI strings in Swedish. `satisfies Messages` makes tsc fail on a missing or extra key.

import type { Messages } from './en.ts';

export const sv = {
  app: {
    title: 'Träd i Malmö',
  },
  language: {
    switchTo: 'Byt till svenska',
    en: 'English',
    sv: 'Svenska',
  },
  settings: {
    label: 'Inställningar',
    open: 'Öppna inställningar',
    close: 'Stäng inställningar',
  },
  legend: {
    title: 'Teckenförklaring',
    open: 'Visa teckenförklaring',
    close: 'Dölj teckenförklaring',
    size: 'Större prick = bredare krona',
  },
  theme: {
    toDark: 'Byt till mörkt tema',
    toLight: 'Byt till ljust tema',
  },
  trees: {
    count: (n: number) => `${n.toLocaleString('sv')} träd`,
  },
  treePanel: {
    close: 'Stäng trädinformation',
    more: 'Visa mer',
    less: 'Visa mindre',
    loadFailed: 'Det gick inte att ladda uppgifterna.',
    retry: 'Försök igen',
    noData: 'Ingen uppgift',
    unknownSpecies: 'Okänd art',
    vitality: {
      1: 'God',
      2: 'Måttlig',
      3: 'Dålig',
      4: 'Mycket dålig',
    },
    fields: {
      category: 'Kategori',
      type: 'Typ',
      vitality: 'Vitalitet',
      ground_cover: 'Marktäckning',
      origin: 'Ursprung',
      planting_year: 'Planteringsår',
      trunk_diameter_cm: 'Stamdiameter',
      crown_diameter_m: 'Krondiameter',
      survey_date: 'Inventerad',
    },
  },
} satisfies Messages;
