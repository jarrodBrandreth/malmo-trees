import { namedFlavor } from '@protomaps/basemaps';
import { CATEGORY_COLORS, HISTORIC_COLOR } from './colors.ts';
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

// Trees with no crown size are drawn as 4 m wide.
// Crowns are capped at 30 m, so a bad value in the data (such as 67 m) can't cover nearby trees.
const crownDiameter: ExpressionSpecification = [
  'min',
  30,
  ['coalesce', ['get', 'crown_diameter_m'], 4],
];

// Turn metres into pixels at Malmö's latitude, at zoom 13 and 20.
const PX_PER_M_Z13 = 0.046;
const PX_PER_M_Z20 = 5.92;

// Small dots when zoomed out, then each tree's real crown size when zoomed in,
// never smaller than the given pixel sizes at zoom 10, 13 and 20.
// A zoom expression must be the top level of the radius, so the minimums go inside it.
const crownRadius = (
  minZ10: number,
  minZ13: number,
  minZ20: number,
): ExpressionSpecification => [
  'interpolate',
  ['exponential', 2],
  ['zoom'],
  10,
  minZ10,
  13,
  ['max', minZ13, ['*', crownDiameter, PX_PER_M_Z13]],
  20,
  ['max', minZ20, ['*', crownDiameter, PX_PER_M_Z20]],
];

// 2 px at zoom 13, not 3, so street trees about 8 m apart keep a gap and don't join into solid lines.
const treeRadius = crownRadius(1.5, 2, 3);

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

// Never smaller than minPx, so a highlighted tree stays easy to see zoomed out.
const highlightRadius = (minPx: number) => crownRadius(minPx, minPx, minPx);

// Matches only the selected tree; -1 matches nothing, as tree ids start at 0.
export const selectedTreeFilter = (id: number | null): FilterSpecification => [
  '==',
  ['id'],
  id ?? -1,
];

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
