import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Protocol } from 'pmtiles';
import { layers, namedFlavor } from '@protomaps/basemaps';
// the parts of the map MapLibre builds out of HTML
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './map-view.module.css';
import type { Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import { publicUrl } from '#src/utils/public-url.ts';
import { treesStyle } from './trees.ts';

// Lets sources use `pmtiles://` URLs.
const protocol = new Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);

// maplibre-gl v6 loads its web worker from a separate file next to its main bundle.
// Vite's dependency pre-bundling moves the main file, so MapLibre can't find the worker
// ("Worker failed to load"). `?worker&url` makes Vite bundle the worker and give us its URL.
maplibregl.setWorkerUrl(workerUrl);

// Basemap place names follow the UI language. Tree layers have no text.
const mapStyle = (lang: Lang): StyleSpecification => ({
  version: 8,
  glyphs: publicUrl('fonts/{fontstack}/{range}.pbf'),
  sprite: publicUrl('sprites/light'),
  sources: {
    protomaps: {
      type: 'vector',
      url: `pmtiles://${publicUrl('malmo.pmtiles')}`,
      attribution: '© OpenStreetMap',
    },
    ...treesStyle.sources,
  },

  layers: [
    ...layers('protomaps', namedFlavor('light'), { lang }),
    ...treesStyle.layers,
  ],
});

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const { lang } = useT();
  const styleLangRef = useRef(lang); // the language the map's style was built with

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      center: [13.0, 55.605],
      zoom: 12,
      minZoom: 10, // don't zoom out past the map area
      // The basemap tiles stop at z15 and the tree tiles at z14. MapLibre stretches both up to here.
      maxZoom: 18,
      maxBounds: [
        [12.82, 55.458],
        [13.24, 55.702],
      ],
      style: mapStyle(styleLangRef.current),
    });
    mapRef.current = map;
    return () => {
      map.remove(); // cleanup also keeps StrictMode's double mount safe
      mapRef.current = null;
    };
  }, []);

  // setStyle compares the new style with the old one and only changes the label text,
  // so the map keeps its position and tiles instead of being rebuilt.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleLangRef.current === lang) return;
    styleLangRef.current = lang;
    map.setStyle(mapStyle(lang));
  }, [lang]);

  return <div ref={containerRef} className={styles.map_view} />;
}
