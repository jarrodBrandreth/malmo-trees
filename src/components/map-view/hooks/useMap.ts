import { useEffect, useRef, type RefObject } from 'react';
import * as maplibregl from 'maplibre-gl';
import '../maplibre-setup.ts';
import { messages, type Lang } from '#src/i18n/messages.ts';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import type { Theme } from '#src/theme/theme.ts';
import {
  MAX_BOUNDS,
  MAX_ZOOM,
  MIN_ZOOM,
  START_CENTER,
  START_ZOOM,
} from '../config.ts';
import { mapStyle } from '../style/map-style.ts';

export type MapRef = RefObject<maplibregl.Map | null>;

// MapLibre's own UI text, in the app's language.
const mapLocale = (lang: Lang) => ({
  'GeolocateControl.FindMyLocation': messages[lang].location.findMe,
  'GeolocateControl.LocationNotAvailable': messages[lang].location.notAvailable,
});

type MapOptions = {
  lang: Lang;
  theme: Theme;
  selectedId: number | null;
  historic: TreeRecord[] | null;
};

// Creates the map in the container and rebuilds its style when the language or theme changes.
// Call it before the other map hooks: their effects need the map to exist.
// map.remove() on unmount also removes the controls and listeners they add.
export function useMap(
  containerRef: RefObject<HTMLDivElement | null>,
  { lang, theme, selectedId, historic }: MapOptions,
): MapRef {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const styleRef = useRef({ lang, theme }); // what the map's style was built with
  // Read when the style is rebuilt, so a language or theme change keeps the selection.
  const selectedRef = useRef(selectedId);
  const historicRef = useRef(historic);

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
    return () => {
      map.remove(); // cleanup also keeps StrictMode's double mount safe
      mapRef.current = null;
    };
  }, [containerRef]);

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

  // After the style effect, so a rebuild in the same render uses the values the map shows now.
  // The ring and highlight hooks then update the map to the new values.
  useEffect(() => {
    selectedRef.current = selectedId;
    historicRef.current = historic;
  }, [selectedId, historic]);

  return mapRef;
}
