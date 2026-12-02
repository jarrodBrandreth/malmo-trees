import { namedFlavor } from '@protomaps/basemaps';
import type {
  ExpressionSpecification,
  LayerSpecification,
  SourceSpecification,
} from 'maplibre-gl';
import type { Theme } from '#src/theme/theme.ts';
import { publicUrl } from '#src/utils/public-url.ts';
import { CATEGORY_COLORS } from '../colors.ts';

export const TREES_SOURCE = 'trees';
export const TREES_LAYER = 'trees';
// The -l name given to tippecanoe
export const TREES_SOURCE_LAYER = 'trees';

// Built by the trees script in scripts/trees: see its README.
export const treesSource = (): SourceSpecification => ({
  type: 'vector',
  url: `pmtiles://${publicUrl('data/trees.pmtiles')}`,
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
export const crownRadius = (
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
export const treeRadius = crownRadius(1.5, 2, 3);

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

// The basemap's ground colour (`earth` in @protomaps/basemaps), for the edge on every tree
const groundColor: Record<Theme, string> = {
  light: namedFlavor('light').earth,
  dark: namedFlavor('dark').earth,
};

export const TREE_OPACITY = 0.8;
// The other trees while the historic highlight is on: faded, but still showing streets and parks
export const DIMMED_TREE_OPACITY = 0.25;
export const treeOpacity = (historicShown: boolean) =>
  historicShown ? DIMMED_TREE_OPACITY : TREE_OPACITY;

// Every tree, coloured by category.
export const treesLayer = (
  theme: Theme,
  historicShown: boolean,
): LayerSpecification => ({
  id: TREES_LAYER,
  type: 'circle',
  source: TREES_SOURCE,
  'source-layer': TREES_SOURCE_LAYER,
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
});
