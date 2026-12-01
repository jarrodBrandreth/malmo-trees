import { useEffect, useEffectEvent, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Protocol } from 'pmtiles';
import { layers, namedFlavor } from '@protomaps/basemaps';
// the parts of the map MapLibre builds out of HTML
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './map-view.module.css';
import type { Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import type { Theme } from '#src/theme/theme.ts';
import { useTheme } from '#src/theme/useTheme.ts';
import { publicUrl } from '#src/utils/public-url.ts';
import { keepVisible, type Cover } from './keep-visible.ts';
import { pickTree, type SelectedTree } from './pick-tree.ts';
import {
  SELECTED_TREE_LAYER,
  TREES_LAYER,
  selectedTreeFilter,
  treesLayers,
  treesSources,
} from './trees.ts';

// Lets sources use `pmtiles://` URLs.
const protocol = new Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);

// maplibre-gl v6 loads its web worker from a separate file next to its main bundle.
// Vite's dependency pre-bundling moves the main file, so MapLibre can't find the worker
// ("Worker failed to load"). `?worker&url` makes Vite bundle the worker and give us its URL.
maplibregl.setWorkerUrl(workerUrl);

// A wider halo (outline) than the basemap's default, so text stands out against the trees.
const LABEL_HALO_WIDTH = 2;

const labelLayers = (lang: Lang, theme: Theme): LayerSpecification[] =>
  layers('protomaps', namedFlavor(theme), { lang, labelsOnly: true }).map(
    (layer) =>
      layer.type === 'symbol'
        ? {
            ...layer,
            paint: { ...layer.paint, 'text-halo-width': LABEL_HALO_WIDTH },
          }
        : layer,
  );

// Basemap place names follow the UI language and colours follow the theme. Tree layers have no text.
const mapStyle = (
  lang: Lang,
  theme: Theme,
  selectedId: number | null,
): StyleSpecification => ({
  version: 8,
  glyphs: publicUrl('fonts/{fontstack}/{range}.pbf'),
  sprite: publicUrl(`sprites/${theme}`),
  sources: {
    protomaps: {
      type: 'vector',
      url: `pmtiles://${publicUrl('malmo.pmtiles')}`,
      attribution: '© OpenStreetMap',
    },
    ...treesSources,
  },

  layers: [
    // Trees sit between the basemap and its labels, so labels stay readable.
    ...layers('protomaps', namedFlavor(theme)), // no `lang` = no labels
    ...treesLayers(theme, selectedId),
    ...labelLayers(lang, theme),
  ],
});

type MapViewProps = {
  selected: SelectedTree | null;
  // Called with the clicked tree, or null for a click on empty map.
  onSelect: (tree: SelectedTree | null) => void;
  // The part of the map the tree panel covers, or null when it's closed.
  cover: Cover | null;
};

export function MapView({ selected, onSelect, cover }: MapViewProps) {
  const selectedId = selected?.id ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const { lang } = useT();
  const { theme } = useTheme();
  const styleRef = useRef({ lang, theme }); // what the map's style was built with
  // Read when the style is rebuilt, so a language or theme change keeps the selection.
  const selectedRef = useRef(selectedId);
  const select = useEffectEvent((tree: SelectedTree | null) => onSelect(tree));

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      center: [13.0, 55.605],
      zoom: 12,
      minZoom: 10, // don't zoom out past the map area
      // The basemap tiles stop at z15 and the tree tiles at z14. MapLibre stretches both up to here.
      maxZoom: 20,
      maxBounds: [
        [12.82, 55.458],
        [13.24, 55.702],
      ],
      style: mapStyle(
        styleRef.current.lang,
        styleRef.current.theme,
        selectedRef.current,
      ),
    });
    mapRef.current = map;

    map.on('click', (event) => select(pickTree(map, event.point)));
    map.on('mouseenter', TREES_LAYER, () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', TREES_LAYER, () => {
      map.getCanvas().style.cursor = '';
    });

    return () => {
      map.remove(); // cleanup also keeps StrictMode's double mount safe
      mapRef.current = null;
    };
  }, []);

  // setStyle compares the new style with the old one and only changes what differs
  // (label text, colours, sprite), so the map keeps its position and tiles instead of being rebuilt.
  useEffect(() => {
    const map = mapRef.current;
    const built = styleRef.current;
    if (!map || (built.lang === lang && built.theme === theme)) return;
    styleRef.current = { lang, theme };
    map.setStyle(mapStyle(lang, theme, selectedRef.current));
  }, [lang, theme]);

  // Moves the ring. Skipped until the style has loaded: the first style already has it.
  useEffect(() => {
    selectedRef.current = selectedId;
    const map = mapRef.current;
    if (map?.getLayer(SELECTED_TREE_LAYER)) {
      map.setFilter(SELECTED_TREE_LAYER, selectedTreeFilter(selectedId));
    }
  }, [selectedId]);

  // Runs for a new tree, and when the panel changes size (it opens, or the sheet expands).
  useEffect(() => {
    const map = mapRef.current;
    if (map && selected && cover) keepVisible(map, selected.lngLat, cover);
  }, [selected, cover]);

  return <div ref={containerRef} className={styles.map_view} />;
}
