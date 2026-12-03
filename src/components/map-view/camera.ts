import { LngLatBounds, type Map } from 'maplibre-gl';

// The part of the map a panel covers: a strip along one edge, in pixels.
export type Cover = { side: 'bottom' | 'left'; size: number };

// A tree this close to the edge of the open area counts as hidden.
const MARGIN_PX = 32;

// The part of the map the panel leaves open, in pixels,
// or null if it's too small to aim a tree at.
function openArea(map: Map, cover: Cover) {
  const { clientWidth: right, clientHeight: height } = map.getContainer();
  const left = cover.side === 'left' ? cover.size : 0;
  const bottom = height - (cover.side === 'bottom' ? cover.size : 0);
  if (right - left < 2 * MARGIN_PX || bottom < 2 * MARGIN_PX) return null;
  return { left, right, top: 0, bottom };
}

// Whether a tree is clear of the open area's edges.
function inArea(
  tree: { x: number; y: number },
  area: { left: number; right: number; top: number; bottom: number },
) {
  return (
    tree.x >= area.left + MARGIN_PX &&
    tree.x <= area.right - MARGIN_PX &&
    tree.y >= area.top + MARGIN_PX &&
    tree.y <= area.bottom - MARGIN_PX
  );
}

// Moves the map only if the tree is hidden behind the panel or off screen.
// Then it lands in the middle of the open area. The zoom stays the same.
// MapLibre skips the animation when the user's device asks for reduced motion.
export function keepVisible(map: Map, lngLat: [number, number], cover: Cover) {
  const area = openArea(map, cover);
  // Too little open map to aim for: leave it to the user.
  if (!area) return;
  const tree = map.project(lngLat);
  if (inArea(tree, area)) return;

  const target = { x: (area.left + area.right) / 2, y: area.bottom / 2 };
  map.panBy([tree.x - target.x, tree.y - target.y]);
}

// How far in "go to tree" zooms: close enough to see the tree's own crown.
const GO_TO_ZOOM = 18;
// Longest flight. A longer one, like from the farthest zoom out, jumps there instead of flying.
const MAX_FLIGHT_MS = 4000;
// Room for the toolbar in the top-right corner
const TOOLBAR_PX = 64;

// Slack for rounding: a flight to GO_TO_ZOOM can end a hair short of it.
const ZOOM_SLACK = 0.01;

// Whether "go to tree" would change anything: the map is zoomed out further than
// GO_TO_ZOOM, or the tree is off screen or behind the panel.
// With too little open map, only the zoom counts: moving the map wouldn't help.
export function canZoomTo(map: Map, lngLat: [number, number], cover: Cover) {
  if (map.getZoom() < GO_TO_ZOOM - ZOOM_SLACK) return true;
  const area = openArea(map, cover);
  return area != null && !inArea(map.project(lngLat), area);
}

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
