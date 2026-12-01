import type {
  ExpressionSpecification,
  FilterSpecification,
  LayerSpecification,
  SourceSpecification,
} from 'maplibre-gl';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import type { Theme } from '#src/theme/theme.ts';
import { publicUrl } from '#src/utils/public-url.ts';

export const TREES_LAYER = 'trees';
export const SELECTED_TREE_LAYER = 'trees-selected';
export const HISTORIC_SOURCE = 'historic';
export const HISTORIC_LAYER = 'trees-historic';

// Trees planted before 1900, from stats.json. Same id and fields as the tiles,
// so the radius expression and pickTree work on both.
export const historicData = (trees: TreeRecord[] | null) => ({
  type: 'FeatureCollection' as const,
  features: (trees ?? []).map((tree) => ({
    type: 'Feature' as const,
    id: tree.id,
    geometry: { type: 'Point' as const, coordinates: tree.lngLat },
    properties: tree.tile,
  })),
});

// historic: the trees to highlight, or null when the highlight is off
export const treesSources = (
  historic: TreeRecord[] | null,
): Record<string, SourceSpecification> => ({
  // Built by the trees script in scripts/trees: see its README.
  trees: {
    type: 'vector',
    url: `pmtiles://${publicUrl('data/trees.pmtiles')}`,
    attribution: '© Malmö stad',
  },
  [HISTORIC_SOURCE]: { type: 'geojson', data: historicData(historic) },
});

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

// Like treeRadius, but never smaller than minPx, so a highlighted tree stays easy to see zoomed out.
// A zoom expression must be the top level of the radius, so this can't wrap treeRadius in 'max'.
const highlightRadius = (minPx: number): ExpressionSpecification => [
  'interpolate',
  ['exponential', 2],
  ['zoom'],
  10,
  minPx,
  13,
  ['max', minPx, ['*', crownDiameter, 0.046]],
  20,
  ['max', minPx, ['*', crownDiameter, 5.92]],
];

// Amber, apart from both greens and the grey. The map legend uses it too.
export const HISTORIC_COLOR = '#e08a00';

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
// The other trees while the historic highlight is on: faded, but still showing streets and parks
export const DIMMED_TREE_OPACITY = 0.25;
export const treeOpacity = (historicShown: boolean) =>
  historicShown ? DIMMED_TREE_OPACITY : TREE_OPACITY;

// A ring that stands out against the basemap of each theme
const ringColor: Record<Theme, string> = { light: '#111111', dark: '#ffffff' };
// An edge that keeps each highlighted tree apart from its neighbours
const edgeColor: Record<Theme, string> = { light: '#ffffff', dark: '#111111' };

export const treesLayers = (
  theme: Theme,
  selectedId: number | null,
  historicShown: boolean,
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
      'circle-opacity': treeOpacity(historicShown),
    },
  },
  // Above the other trees, below the selection ring.
  {
    id: HISTORIC_LAYER,
    type: 'circle',
    source: HISTORIC_SOURCE,
    layout: { visibility: historicShown ? 'visible' : 'none' },
    paint: {
      'circle-color': HISTORIC_COLOR,
      'circle-radius': highlightRadius(5),
      'circle-opacity': 0.9,
      'circle-stroke-width': 1.5,
      'circle-stroke-color': edgeColor[theme],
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
