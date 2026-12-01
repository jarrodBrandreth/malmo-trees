import type {
  ExpressionSpecification,
  FilterSpecification,
  LayerSpecification,
  SourceSpecification,
} from 'maplibre-gl';
import type { Theme } from '#src/theme/theme.ts';
import { publicUrl } from '#src/utils/public-url.ts';

export const TREES_LAYER = 'trees';
export const SELECTED_TREE_LAYER = 'trees-selected';

export const treesSources: Record<string, SourceSpecification> = {
  // Built by the trees script in scripts/trees: see its README.
  trees: {
    type: 'vector',
    url: `pmtiles://${publicUrl('data/trees.pmtiles')}`,
    attribution: '© Malmö stad',
  },
};

// Small dots when zoomed out, then each tree's real crown size when zoomed in.
// 0.046 and 5.92 turn metres into pixels at Malmö's latitude at zoom 13 and 20.
// Trees with no crown size are drawn as 4 m wide.
// Crowns are capped at 30 m, so a bad value in the data (such as 67 m) can't cover nearby trees.
const crownDiameter: ExpressionSpecification = [
  'min',
  30,
  ['coalesce', ['get', 'crown_diameter_m'], 4],
];

const treeRadius: ExpressionSpecification = [
  'interpolate',
  ['exponential', 2],
  ['zoom'],
  10,
  1.5,
  13,
  ['max', 3, ['*', crownDiameter, 0.046]],
  20,
  ['max', 3, ['*', crownDiameter, 5.92]],
];

// Matches only the selected tree; -1 matches nothing, as tree ids start at 0.
export const selectedTreeFilter = (id: number | null): FilterSpecification => [
  '==',
  ['id'],
  id ?? -1,
];

// Dot colour for each tree category. The map legend uses these too.
export const CATEGORY_COLORS = {
  deciduous: '#4c9a2a',
  conifer: '#1f5f3a',
  unknown: '#8a8a8a', // also used for trees with no category
} as const;
export const TREE_OPACITY = 0.8;

// A ring that stands out against the basemap of each theme
const ringColor: Record<Theme, string> = { light: '#111111', dark: '#ffffff' };

export const treesLayers = (
  theme: Theme,
  selectedId: number | null,
): LayerSpecification[] => [
  {
    id: TREES_LAYER,
    type: 'circle',
    source: 'trees',
    'source-layer': 'trees', // the -l name given to tippecanoe
    paint: {
      'circle-color': [
        'match',
        ['get', 'category'],
        'deciduous',
        CATEGORY_COLORS.deciduous,
        'conifer',
        CATEGORY_COLORS.conifer,
        CATEGORY_COLORS.unknown, // unknown or no category
      ],
      'circle-radius': treeRadius,
      'circle-opacity': TREE_OPACITY,
    },
  },
  // Its own layer, so the ring is drawn above neighbouring trees.
  {
    id: SELECTED_TREE_LAYER,
    type: 'circle',
    source: 'trees',
    'source-layer': 'trees',
    filter: selectedTreeFilter(selectedId),
    paint: {
      'circle-radius': treeRadius,
      'circle-opacity': 0,
      'circle-stroke-width': 3,
      'circle-stroke-color': ringColor[theme],
    },
  },
];
