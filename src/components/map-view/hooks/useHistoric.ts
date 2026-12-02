import { useEffect, useEffectEvent } from 'react';
import type { GeoJSONSource } from 'maplibre-gl';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import { fitTrees, type Cover } from '../camera.ts';
import {
  HISTORIC_LAYER,
  HISTORIC_SOURCE,
  historicData,
} from '../layers/historic.ts';
import { TREES_LAYER, treeOpacity } from '../layers/trees.ts';
import type { MapRef } from './useMap.ts';

// Shows or hides the highlight, then fits the map to it when it turns on.
// Skipped until the style has loaded: the first style already has it.
export function useHistoric(
  mapRef: MapRef,
  historic: TreeRecord[] | null,
  cover: Cover | null,
) {
  const fitHistoric = useEffectEvent((trees: TreeRecord[]) => {
    const map = mapRef.current;
    if (map)
      fitTrees(
        map,
        trees.map((tree) => tree.lngLat),
        cover,
      );
  });

  useEffect(() => {
    const map = mapRef.current;
    const source = map?.getSource<GeoJSONSource>(HISTORIC_SOURCE);
    if (!map || !source) return;
    source.setData(historicData(historic));
    map.setLayoutProperty(
      HISTORIC_LAYER,
      'visibility',
      historic ? 'visible' : 'none',
    );
    // The edge fades with the dots, so dimmed trees don't keep a full-strength edge
    for (const property of [
      'circle-opacity',
      'circle-stroke-opacity',
    ] as const) {
      map.setPaintProperty(
        TREES_LAYER,
        property,
        treeOpacity(historic != null),
      );
    }
    if (historic) fitHistoric(historic);
  }, [mapRef, historic]);
}
