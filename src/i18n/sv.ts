// UI strings in Swedish. `satisfies Messages` makes tsc fail on a missing or extra key.

import type { Messages } from './en.ts';

export const sv = {
  language: {
    en: 'English',
    sv: 'Svenska',
  },
  menu: {
    label: 'Teckenförklaring och inställningar',
    open: 'Visa teckenförklaring och inställningar',
    close: 'Dölj teckenförklaring och inställningar',
    dataFrom: (date: string) => `*Data från ${date}`,
  },
  settings: {
    title: 'Inställningar',
    language: 'Språk',
    theme: 'Tema',
    controlSize: 'Knappstorlek',
  },
  legend: {
    title: 'Teckenförklaring',
    size: 'Större prick = bredare krona',
    historic: (year: number) => `Planterat före ${year}`,
    historicHint: 'Slå på i Trädstatistik',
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
    light: 'Ljust',
    dark: 'Mörkt',
  },
  controlSize: {
    sm: 'Liten',
    md: 'Mellan',
    lg: 'Stor',
  },
  treePanel: {
    close: 'Stäng trädinformation',
    zoomTo: 'Zooma in på trädet',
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
