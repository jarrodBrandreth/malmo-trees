import type { LayerSpecification, SourceSpecification } from 'maplibre-gl';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import type { Theme } from '#src/theme/theme.ts';
import { HISTORIC_COLOR } from '../colors.ts';
import { crownRadius } from './trees.ts';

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
export const historicSource = (
  historic: TreeRecord[] | null,
): SourceSpecification => ({ type: 'geojson', data: historicData(historic) });

// An edge that keeps each highlighted tree apart from its neighbours
const edgeColor: Record<Theme, string> = { light: '#ffffff', dark: '#111111' };

// Never smaller than 5 px, so a highlighted tree stays easy to see zoomed out.
const historicRadius = crownRadius(5, 5, 5);

// Goes above the other trees and below the selection ring.
export const historicLayer = (
  theme: Theme,
  shown: boolean,
): LayerSpecification => ({
  id: HISTORIC_LAYER,
  type: 'circle',
  source: HISTORIC_SOURCE,
  layout: { visibility: shown ? 'visible' : 'none' },
  paint: {
    'circle-color': HISTORIC_COLOR,
    'circle-radius': historicRadius,
    'circle-opacity': 0.9,
    'circle-stroke-width': 1,
    'circle-stroke-color': edgeColor[theme],
  },
});
