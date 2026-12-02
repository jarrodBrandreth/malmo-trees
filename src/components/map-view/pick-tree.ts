import type { Map, PointLike } from 'maplibre-gl';
import type { TreeDetails, TreeTileProperties } from '#src/shared/tree-data.ts';
import { HISTORIC_LAYER } from './layers/historic.ts';
import { TREES_LAYER } from './layers/trees.ts';

// A tree picked on the map, with what the tiles know about it.
export type SelectedTree = {
  id: number;
  lngLat: [number, number];
  tile: TreeTileProperties;
  // true when picked in the stats panel: the map zooms in on it
  goTo?: boolean;
  // Known already (a record from stats.json), so the panel doesn't load them
  details?: TreeDetails;
};

// How far from a dot a click still counts, in pixels. Small dots are hard to hit, above all with a finger.
const HIT_PX = 8;

// tippecanoe leaves out null values, so a missing property means no data.
const asString = (v: unknown) => (typeof v === 'string' ? v : null);
const asNumber = (v: unknown) => (typeof v === 'number' ? v : null);

// The tree nearest the clicked point, or null if there is none close enough.
export function pickTree(map: Map, point: { x: number; y: number }) {
  const box: [PointLike, PointLike] = [
    [point.x - HIT_PX, point.y - HIT_PX],
    [point.x + HIT_PX, point.y + HIT_PX],
  ];
  let picked: SelectedTree | null = null;
  let pickedDistance = Infinity;

  // The historic layer too: zoomed out, the tiles may have left a historic tree out.
  // Its features have the same id and fields as the tiles.
  for (const feature of map.queryRenderedFeatures(box, {
    layers: [TREES_LAYER, HISTORIC_LAYER],
  })) {
    if (typeof feature.id !== 'number' || feature.geometry.type !== 'Point')
      continue;
    const [lng, lat] = feature.geometry.coordinates;
    const dot = map.project([lng, lat]);
    const distance = (dot.x - point.x) ** 2 + (dot.y - point.y) ** 2;
    if (distance >= pickedDistance) continue;
    pickedDistance = distance;
    picked = {
      id: feature.id,
      lngLat: [lng, lat],
      tile: {
        scientific_name: asString(feature.properties.scientific_name),
        category: asString(feature.properties.category),
        crown_diameter_m: asNumber(feature.properties.crown_diameter_m),
      },
    };
  }
  return picked;
}
