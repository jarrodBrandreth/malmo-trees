import type { Theme } from '#src/theme/theme.ts';

// Colours the map layers and the map legend share.

// Dot colour for each tree category, per theme.
// Conifers are teal, not a darker green, so they don't get lost in parks.
// Dark theme uses a lighter teal, so conifers show on the dark basemap.
export const CATEGORY_COLORS = {
  light: {
    deciduous: '#4c9a2a',
    conifer: '#16808a',
    unknown: '#8a8a8a', // also used for trees with no category
  },
  dark: {
    deciduous: '#4c9a2a',
    conifer: '#4fc1c7',
    unknown: '#8a8a8a',
  },
} as const satisfies Record<Theme, Record<string, string>>;

// Amber, apart from both greens and the grey.
export const HISTORIC_COLOR = '#e08a00';
