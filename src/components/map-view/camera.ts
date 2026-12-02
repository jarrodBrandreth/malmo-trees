import { LngLatBounds, type Map } from 'maplibre-gl';

// The part of the map a panel covers: a strip along one edge, in pixels.
export type Cover = { side: 'bottom' | 'left'; size: number };

// A tree this close to the edge of the open area counts as hidden.
const MARGIN_PX = 32;

// Moves the map only if the tree is hidden behind the panel or off screen.
// Then it lands in the middle of the open area. The zoom stays the same.
// MapLibre skips the animation when the user's device asks for reduced motion.
export function keepVisible(map: Map, lngLat: [number, number], cover: Cover) {
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const left = cover.side === 'left' ? cover.size : 0;
  const bottom = height - (cover.side === 'bottom' ? cover.size : 0);
  // Too little open map to aim for: leave it to the user.
  if (width - left < 2 * MARGIN_PX || bottom < 2 * MARGIN_PX) return;

  const tree = map.project(lngLat);
  const visible =
    tree.x >= left + MARGIN_PX &&
    tree.x <= width - MARGIN_PX &&
    tree.y >= MARGIN_PX &&
    tree.y <= bottom - MARGIN_PX;
  if (visible) return;

  const target = { x: (left + width) / 2, y: bottom / 2 };
  map.panBy([tree.x - target.x, tree.y - target.y]);
}

// How far in "go to tree" zooms: close enough to see the tree's own crown.
const GO_TO_ZOOM = 18;
// Longest flight: a far jump at a high zoom would otherwise take about 5 seconds.
const MAX_FLIGHT_MS = 2000;
// Room for the toolbar in the top-right corner
const TOOLBAR_PX = 64;

// Flies to a tree and puts it in the middle of the open area.
// Uses offset, not padding: padding would stay on the map after the flight.
export function zoomToTree(map: Map, lngLat: [number, number], cover: Cover) {
  map.flyTo({
    center: lngLat,
    zoom: Math.max(map.getZoom(), GO_TO_ZOOM),
    maxDuration: MAX_FLIGHT_MS,
    offset: cover.side === 'left' ? [cover.size / 2, 0] : [0, -cover.size / 2],
  });
}

// Fits every tree into the open area, clear of the toolbar and the panel.
export function fitTrees(
  map: Map,
  lngLats: [number, number][],
  cover: Cover | null,
) {
  if (!lngLats.length) return;
  const bounds = new LngLatBounds(lngLats[0], lngLats[0]);
  for (const lngLat of lngLats) bounds.extend(lngLat);

  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const padding = {
    top: TOOLBAR_PX,
    right: MARGIN_PX,
    bottom: MARGIN_PX + (cover?.side === 'bottom' ? cover.size : 0),
    left: MARGIN_PX + (cover?.side === 'left' ? cover.size : 0),
  };
  // Not enough open map left beside the panel: fit to the whole map instead.
  if (
    width - padding.left - padding.right < 2 * MARGIN_PX ||
    height - padding.top - padding.bottom < 2 * MARGIN_PX
  ) {
    padding.bottom = padding.left = MARGIN_PX;
  }
  map.fitBounds(bounds, { padding, maxZoom: 16 });
}
