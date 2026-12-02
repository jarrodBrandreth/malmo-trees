import { namedFlavor } from '@protomaps/basemaps';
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
export const SELECTED_TREE_OUTLINE_LAYER = 'trees-selected-outline';
// Both layers of the selection ring, which follow the selected tree together
export const SELECTED_TREE_LAYERS = [
  SELECTED_TREE_OUTLINE_LAYER,
  SELECTED_TREE_LAYER,
];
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
  // 2 px, not 3, so street trees about 8 m apart keep a gap and don't join into solid lines
  ['max', 2, ['*', crownDiameter, 0.046]],
  20,
  ['max', 3, ['*', crownDiameter, 5.92]],
];

// An edge in the basemap's ground colour that fades in from zoom 15 to 17,
// so overlapping crowns read as separate trees close up. Zoomed out, the dots have no edge.
const treeEdgeWidth: ExpressionSpecification = [
  'interpolate',
  ['linear'],
  ['zoom'],
  15,
  0,
  17,
  1,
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

// Dot colour for each tree category, per theme. The map legend uses these too.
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
export const TREE_OPACITY = 0.8;
// The other trees while the historic highlight is on: faded, but still showing streets and parks
export const DIMMED_TREE_OPACITY = 0.25;
export const treeOpacity = (historicShown: boolean) =>
  historicShown ? DIMMED_TREE_OPACITY : TREE_OPACITY;

// The selection ring is white with a black outline, so it stands out on any tree colour and either theme.
const RING_COLOR = '#ffffff';
const RING_WIDTH = 3;
const RING_OUTLINE_COLOR = '#111111';
const RING_OUTLINE_WIDTH = 1.5; // shows outside the white ring
// An edge that keeps each highlighted tree apart from its neighbours
const edgeColor: Record<Theme, string> = { light: '#ffffff', dark: '#111111' };
// The basemap's ground colour (`earth` in @protomaps/basemaps), for the edge on every tree
const groundColor: Record<Theme, string> = {
  light: namedFlavor('light').earth,
  dark: namedFlavor('dark').earth,
};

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
        CATEGORY_COLORS[theme].deciduous,
        'conifer',
        CATEGORY_COLORS[theme].conifer,
        CATEGORY_COLORS[theme].unknown, // unknown or no category
      ],
      'circle-radius': treeRadius,
      'circle-opacity': treeOpacity(historicShown),
      'circle-stroke-width': treeEdgeWidth,
      'circle-stroke-color': groundColor[theme],
      'circle-stroke-opacity': treeOpacity(historicShown),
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
      'circle-stroke-width': 1,
      'circle-stroke-color': edgeColor[theme],
    },
  },
  // Their own layers, so the ring is drawn above neighbouring trees.
  // The black ring is wider and the white one is drawn on top, leaving a black outline outside.
  {
    id: SELECTED_TREE_OUTLINE_LAYER,
    type: 'circle',
    source: 'trees',
    'source-layer': 'trees',
    filter: selectedTreeFilter(selectedId),
    paint: {
      'circle-radius': treeRadius,
      'circle-opacity': 0,
      'circle-stroke-width': RING_WIDTH + RING_OUTLINE_WIDTH,
      'circle-stroke-color': RING_OUTLINE_COLOR,
    },
  },
  {
    id: SELECTED_TREE_LAYER,
    type: 'circle',
    source: 'trees',
    'source-layer': 'trees',
    filter: selectedTreeFilter(selectedId),
    paint: {
      'circle-radius': treeRadius,
      'circle-opacity': 0,
      'circle-stroke-width': RING_WIDTH,
      'circle-stroke-color': RING_COLOR,
    },
  },
];
