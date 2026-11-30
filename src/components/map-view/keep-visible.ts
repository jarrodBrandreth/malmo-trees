import type { Map } from 'maplibre-gl';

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
