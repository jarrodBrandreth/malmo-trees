import { useEffect, useRef } from 'react';
import { keepVisible, zoomToTree, type Cover } from '../camera.ts';
import type { SelectedTree } from '../pick-tree.ts';
import type { MapRef } from './useMap.ts';

// Runs for a new tree, and when the panel changes size (it opens, or the sheet expands).
// A tree picked in the stats panel is flown to and zoomed in on. If the panel changes size
// during that flight, the flight starts again with the new size instead of being cut short.
export function useFollowSelected(
  mapRef: MapRef,
  selected: SelectedTree | null,
  cover: Cover | null,
) {
  // The "go to" tree the map last flew to, so it flies once per press
  const flownRef = useRef<SelectedTree | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected || !cover) return;
    if (selected.goTo && (flownRef.current !== selected || map.isMoving())) {
      flownRef.current = selected;
      zoomToTree(map, selected.lngLat, cover);
    } else {
      keepVisible(map, selected.lngLat, cover);
    }
  }, [mapRef, selected, cover]);
}
