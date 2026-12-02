// UI strings in English. English is the fallback and the source of the Messages type:
// every other language must have the same keys (see sv.ts).

export const en = {
  language: {
    en: 'English',
    sv: 'Svenska',
  },
  menu: {
    label: 'Legend and settings',
    open: 'Show legend and settings',
    close: 'Hide legend and settings',
    dataFrom: (date: string) => `*Data from ${date}`,
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    theme: 'Theme',
    controlSize: 'Button size',
  },
  legend: {
    title: 'Legend',
    size: 'Bigger dot = wider crown',
    historic: (year: number) => `Planted before ${year}`,
    historicHint: 'Turn on in Tree stats',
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
    light: 'Light',
    dark: 'Dark',
  },
  controlSize: {
    sm: 'Small',
    md: 'Medium',
    lg: 'Large',
  },
  treePanel: {
    close: 'Close tree details',
    zoomTo: 'Zoom in on tree',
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
