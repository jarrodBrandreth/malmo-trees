import { useEffect } from 'react';
import {
  SELECTION_RING_LAYERS,
  selectedTreeFilter,
} from '../layers/selection-ring.ts';
import type { MapRef } from './useMap.ts';

// Moves the ring. Skipped until the style has loaded: the first style already has it.
export function useSelectionRing(mapRef: MapRef, selectedId: number | null) {
  useEffect(() => {
    const map = mapRef.current;
    for (const layer of SELECTION_RING_LAYERS) {
      if (map?.getLayer(layer)) {
        map.setFilter(layer, selectedTreeFilter(selectedId));
      }
    }
  }, [mapRef, selectedId]);
}
