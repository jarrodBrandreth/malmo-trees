// UI strings in English. English is the fallback and the source of the Messages type:
// every other language must have the same keys (see sv.ts).

export const en = {
  app: {
    title: 'Trees in Malmo',
  },
  language: {
    switchTo: 'Switch to English', // written in this file's language: it's read by someone switching to it
    en: 'English',
    sv: 'Svenska',
  },
  settings: {
    label: 'Settings',
    open: 'Open settings',
    close: 'Close settings',
  },
  legend: {
    title: 'Map key',
    open: 'Show map key',
    close: 'Hide map key',
    size: 'Bigger dot = wider crown',
    historic: (year: number) => `Planted before ${year}`,
  },
  stats: {
    title: 'Tree stats',
    open: 'Show tree stats',
    close: 'Hide tree stats',
    total: (n: number) => `${n.toLocaleString('en')} trees on the map`,
    oldest: 'Oldest tree',
    plantedAround: (year: number) => `Planted around ${year}`,
    widestTrunk: 'Widest trunk',
    showOnMap: 'Show on map',
    historic: (n: number, year: number) =>
      `Highlight the ${n} trees planted before ${year}`,
    loading: 'Loading…',
    loadFailed: "Couldn't load the stats.",
    retry: 'Try again',
  },
  location: {
    findMe: 'Show my location',
    notAvailable: 'Location not available',
    outOfBounds: "You're outside Malmö. Come and visit!",
    denied: 'Location is blocked. Allow it in your browser settings.',
    unavailable: "Couldn't find your location.",
    timeout: 'Finding your location took too long. Try again.',
  },
  notice: {
    close: 'Close message',
  },
  theme: {
    toDark: 'Switch to dark theme',
    toLight: 'Switch to light theme',
  },
  trees: {
    count: (n: number) =>
      `${n.toLocaleString('en')} ${n === 1 ? 'tree' : 'trees'}`,
  },
  treePanel: {
    close: 'Close tree details',
    more: 'Show more',
    less: 'Show less',
    loadFailed: "Couldn't load the details.",
    retry: 'Try again',
    noData: 'No data',
    unknownSpecies: 'Unknown species',
    vitality: {
      1: 'Good',
      2: 'Moderate',
      3: 'Poor',
      4: 'Very poor',
    },
    fields: {
      category: 'Category',
      type: 'Type',
      vitality: 'Vitality',
      ground_cover: 'Ground cover',
      origin: 'Origin',
      planting_year: 'Planting year',
      trunk_diameter_cm: 'Trunk diameter',
      crown_diameter_m: 'Crown diameter',
      survey_date: 'Surveyed',
    },
  },
};

export type Messages = typeof en;
