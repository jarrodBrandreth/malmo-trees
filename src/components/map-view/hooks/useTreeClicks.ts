import { useEffect, useEffectEvent } from 'react';
import { HISTORIC_LAYER } from '../layers/historic.ts';
import { TREES_LAYER } from '../layers/trees.ts';
import { pickTree, type SelectedTree } from '../pick-tree.ts';
import type { MapRef } from './useMap.ts';

// Picks a tree on click, and shows a pointer over any clickable tree.
// onSelect gets the clicked tree, or null for a click on empty map.
export function useTreeClicks(
  mapRef: MapRef,
  onSelect: (tree: SelectedTree | null) => void,
) {
  const select = useEffectEvent((tree: SelectedTree | null) => onSelect(tree));

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.on('click', (event) => select(pickTree(map, event.point)));
    for (const layer of [TREES_LAYER, HISTORIC_LAYER]) {
      map.on('mouseenter', layer, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', layer, () => {
        map.getCanvas().style.cursor = '';
      });
    }
  }, [mapRef]);
}
