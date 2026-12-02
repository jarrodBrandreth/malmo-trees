import { useEffect, useEffectEvent, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type {
  GeoJSONSource,
  LayerSpecification,
  StyleSpecification,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Protocol } from 'pmtiles';
import { layers, namedFlavor } from '@protomaps/basemaps';
// the parts of the map MapLibre builds out of HTML
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './map-view.module.css';
import { messages, type Lang } from '#src/i18n/messages.ts';
import { Notice } from '#src/components/notice/Notice.tsx';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import { useT } from '#src/i18n/useT.ts';
import type { Theme } from '#src/theme/theme.ts';
import { useTheme } from '#src/theme/useTheme.ts';
import { publicUrl } from '#src/utils/public-url.ts';
import { fitTrees, keepVisible, zoomToTree, type Cover } from './camera.ts';
import {
  MAX_BOUNDS,
  MAX_ZOOM,
  MIN_ZOOM,
  START_CENTER,
  START_ZOOM,
} from './config.ts';
import { pickTree, type SelectedTree } from './pick-tree.ts';
import {
  HISTORIC_LAYER,
  HISTORIC_SOURCE,
  historicData,
  historicLayer,
  historicSource,
} from './layers/historic.ts';
import {
  SELECTION_RING_LAYERS,
  selectedTreeFilter,
  selectionRingLayers,
} from './layers/selection-ring.ts';
import {
  TREES_LAYER,
  TREES_SOURCE,
  treeOpacity,
  treesLayer,
  treesSource,
} from './layers/trees.ts';

// Lets sources use `pmtiles://` URLs.
const protocol = new Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);

// maplibre-gl v6 loads its web worker from a separate file next to its main bundle.
// Vite's dependency pre-bundling moves the main file, so MapLibre can't find the worker
// ("Worker failed to load"). `?worker&url` makes Vite bundle the worker and give us its URL.
maplibregl.setWorkerUrl(workerUrl);

// MapLibre's own UI text, in the app's language.
const mapLocale = (lang: Lang) => ({
  'GeolocateControl.FindMyLocation': messages[lang].location.findMe,
  'GeolocateControl.LocationNotAvailable': messages[lang].location.notAvailable,
});

type LocationNotice = 'outOfBounds' | 'denied' | 'unavailable' | 'timeout';

// Geolocation API error codes: 1 permission denied, 2 position unavailable, 3 timeout.
const errorNotice = (code: number): LocationNotice =>
  code === 1 ? 'denied' : code === 3 ? 'timeout' : 'unavailable';

// A wider halo (outline) than the basemap's default, so text stands out against the trees.
const LABEL_HALO_WIDTH = 2;

// Park, garden and beach names. The basemap's green is too close to the parks and tree dots to read.
// Darker on light, paler on dark, so the text stands apart from the green behind it.
const PARK_LABEL_COLOR: Record<Theme, string> = {
  light: '#145a32',
  dark: '#8fe0b0',
};

// Neighbourhood names. More contrast than the basemap's grey, but still lighter than city names.
const NEIGHBOURHOOD_LABEL_COLOR: Record<Theme, string> = {
  light: '#6e6e6e',
  dark: '#747474',
};

const labelFlavor = (theme: Theme) => {
  const flavor = {
    ...namedFlavor(theme),
    subplace_label: NEIGHBOURHOOD_LABEL_COLOR[theme],
  };
  if (!flavor.pois) return flavor;
  return {
    ...flavor,
    pois: { ...flavor.pois, green: PARK_LABEL_COLOR[theme] },
  };
};

const labelLayers = (lang: Lang, theme: Theme): LayerSpecification[] =>
  layers('protomaps', labelFlavor(theme), { lang, labelsOnly: true }).map(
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
  historic: TreeRecord[] | null,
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
    [TREES_SOURCE]: treesSource(),
    [HISTORIC_SOURCE]: historicSource(historic),
  },

  layers: [
    // Trees sit between the basemap and its labels, so labels stay readable.
    ...layers('protomaps', namedFlavor(theme)), // no `lang` = no labels
    treesLayer(theme, historic != null),
    historicLayer(theme, historic != null),
    ...selectionRingLayers(selectedId),
    ...labelLayers(lang, theme),
  ],
});

type MapViewProps = {
  selected: SelectedTree | null;
  // Called with the clicked tree, or null for a click on empty map.
  onSelect: (tree: SelectedTree | null) => void;
  // The part of the map the tree panel covers, or null when it's closed.
  cover: Cover | null;
  // Trees planted before 1900 to highlight, or null when the highlight is off.
  historic: TreeRecord[] | null;
};

export function MapView({ selected, onSelect, cover, historic }: MapViewProps) {
  const selectedId = selected?.id ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const { lang, t } = useT();
  const { theme } = useTheme();
  const styleRef = useRef({ lang, theme }); // what the map's style was built with
  // Read when the style is rebuilt, so a language or theme change keeps the selection.
  const selectedRef = useRef(selectedId);
  const historicRef = useRef(historic);
  // The "go to" tree the map last flew to, so it flies once per press
  const flownRef = useRef<SelectedTree | null>(null);
  const select = useEffectEvent((tree: SelectedTree | null) => onSelect(tree));
  const [notice, setNotice] = useState<{
    kind: LocationNotice;
    id: number;
  } | null>(null);

  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      center: START_CENTER,
      zoom: START_ZOOM,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
      maxBounds: MAX_BOUNDS,
      // Off so it can be added bottom left below, without the default MapLibre credit.
      attributionControl: false,
      locale: mapLocale(styleRef.current.lang),
      style: mapStyle(
        styleRef.current.lang,
        styleRef.current.theme,
        selectedRef.current,
        historicRef.current,
      ),
    });
    mapRef.current = map;
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-left',
    );

    // Shows the user's location and follows it. Moving the map pauses following;
    // pressing the button again moves back and follows again.
    const geolocate = new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
    });
    map.addControl(geolocate, 'bottom-right');
    // Each message is shown once per press: the control reports every new position or error.
    let shown = new Set<LocationNotice>();
    let noticeId = 0;
    const notify = (kind: LocationNotice) => {
      if (shown.has(kind)) return;
      shown.add(kind);
      setNotice({ kind, id: ++noticeId });
    };
    geolocate.on('trackuserlocationstart', () => {
      shown = new Set();
    });
    geolocate.on('outofmaxbounds', () => notify('outOfBounds'));
    geolocate.on('error', (event) => notify(errorNotice(event.code)));

    map.on('click', (event) => select(pickTree(map, event.point)));
    // A pointer over any clickable tree
    for (const layer of [TREES_LAYER, HISTORIC_LAYER]) {
      map.on('mouseenter', layer, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', layer, () => {
        map.getCanvas().style.cursor = '';
      });
    }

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
    map.setStyle(
      mapStyle(lang, theme, selectedRef.current, historicRef.current),
    );
  }, [lang, theme]);

  // MapLibre sets its button's label once, so a language change sets it again here.
  useEffect(() => {
    const button = containerRef.current?.querySelector<HTMLButtonElement>(
      '.maplibregl-ctrl-geolocate',
    );
    if (!button) return;
    const label = button.disabled ? t.location.notAvailable : t.location.findMe;
    button.title = label;
    button.setAttribute('aria-label', label);
  }, [t]);

  // Moves the ring. Skipped until the style has loaded: the first style already has it.
  useEffect(() => {
    selectedRef.current = selectedId;
    const map = mapRef.current;
    for (const layer of SELECTION_RING_LAYERS) {
      if (map?.getLayer(layer)) {
        map.setFilter(layer, selectedTreeFilter(selectedId));
      }
    }
  }, [selectedId]);

  // Shows or hides the highlight, then fits the map to it when it turns on.
  // Skipped until the style has loaded: the first style already has it.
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
    historicRef.current = historic;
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
  }, [historic]);

  // Runs for a new tree, and when the panel changes size (it opens, or the sheet expands).
  // A tree picked in the stats panel is flown to and zoomed in on. If the panel changes size
  // during that flight, the flight starts again with the new size instead of being cut short.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected || !cover) return;
    if (selected.goTo && (flownRef.current !== selected || map.isMoving())) {
      flownRef.current = selected;
      zoomToTree(map, selected.lngLat, cover);
    } else {
      keepVisible(map, selected.lngLat, cover);
    }
  }, [selected, cover]);

  return (
    <>
      <div ref={containerRef} className={styles.map_view} />
      <Notice
        message={notice && t.location[notice.kind]}
        id={notice?.id ?? 0}
        onClose={() => setNotice(null)}
      />
    </>
  );
}
