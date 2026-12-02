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
    historic: (year: number) => `Planterat före ${year}`,
  },
  stats: {
    title: 'Trädstatistik',
    open: 'Visa trädstatistik',
    close: 'Dölj trädstatistik',
    total: (n: number) => `${n.toLocaleString('sv')} träd på kartan`,
    oldest: 'Äldsta trädet',
    plantedAround: (year: number) => `Planterat omkring ${year}`,
    widestTrunk: 'Tjockaste stammen',
    showOnMap: 'Visa på kartan',
    historic: (n: number, year: number) =>
      `Markera de ${n} träd som planterades före ${year}`,
    loading: 'Laddar…',
    loadFailed: 'Det gick inte att ladda statistiken.',
    retry: 'Försök igen',
  },
  location: {
    findMe: 'Visa min plats',
    notAvailable: 'Platsen är inte tillgänglig',
    outOfBounds: 'Du är utanför Malmö. Kom och hälsa på!',
    denied: 'Platsen är blockerad. Tillåt den i webbläsarens inställningar.',
    unavailable: 'Det gick inte att hitta din plats.',
    timeout: 'Det tog för lång tid att hitta din plats. Försök igen.',
  },
  notice: {
    close: 'Stäng meddelandet',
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
