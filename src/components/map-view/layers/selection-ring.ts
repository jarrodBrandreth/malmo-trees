import type { FilterSpecification, LayerSpecification } from 'maplibre-gl';
import { TREES_SOURCE, TREES_SOURCE_LAYER, treeRadius } from './trees.ts';

const RING_LAYER = 'trees-selected';
const RING_OUTLINE_LAYER = 'trees-selected-outline';
// Both layers of the selection ring, which follow the selected tree together
export const SELECTION_RING_LAYERS = [RING_OUTLINE_LAYER, RING_LAYER];

// The selection ring is white with a black outline, so it stands out on any tree colour and either theme.
const RING_COLOR = '#ffffff';
const RING_WIDTH = 3;
const RING_OUTLINE_COLOR = '#111111';
const RING_OUTLINE_WIDTH = 1.5; // shows outside the white ring

// Matches only the selected tree; -1 matches nothing, as tree ids start at 0.
export const selectedTreeFilter = (id: number | null): FilterSpecification => [
  '==',
  ['id'],
  id ?? -1,
];

const ringLayer = (
  id: string,
  selectedId: number | null,
  width: number,
  color: string,
): LayerSpecification => ({
  id,
  type: 'circle',
  source: TREES_SOURCE,
  'source-layer': TREES_SOURCE_LAYER,
  filter: selectedTreeFilter(selectedId),
  paint: {
    'circle-radius': treeRadius,
    'circle-opacity': 0,
    'circle-stroke-width': width,
    'circle-stroke-color': color,
  },
});

// Their own layers, so the ring is drawn above neighbouring trees.
// The black ring is wider and the white one is drawn on top, leaving a black outline outside.
export const selectionRingLayers = (
  selectedId: number | null,
): LayerSpecification[] => [
  ringLayer(
    RING_OUTLINE_LAYER,
    selectedId,
    RING_WIDTH + RING_OUTLINE_WIDTH,
    RING_OUTLINE_COLOR,
  ),
  ringLayer(RING_LAYER, selectedId, RING_WIDTH, RING_COLOR),
];
