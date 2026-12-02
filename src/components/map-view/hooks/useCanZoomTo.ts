import { useEffect, useEffectEvent } from 'react';
import { canZoomTo, type Cover } from '../camera.ts';
import type { SelectedTree } from '../pick-tree.ts';
import type { MapRef } from './useMap.ts';

// Tells the tree panel whether its "go to tree" button would do anything.
// Checks when the map stops moving, not every frame, so the button doesn't flicker during a drag.
export function useCanZoomTo(
  mapRef: MapRef,
  selected: SelectedTree | null,
  cover: Cover | null,
  onChange: (can: boolean) => void,
) {
  const lngLat = selected?.lngLat;
  const check = useEffectEvent(() => {
    const map = mapRef.current;
    onChange(!!map && !!lngLat && !!cover && canZoomTo(map, lngLat, cover));
  });

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onMoveEnd = () => check();
    map.on('moveend', onMoveEnd);
    return () => {
      map.off('moveend', onMoveEnd);
    };
  }, [mapRef]);

  // A new tree or a new panel size: check now. If the map moves for it, moveend checks again.
  useEffect(() => check(), [lngLat, cover]);
}
