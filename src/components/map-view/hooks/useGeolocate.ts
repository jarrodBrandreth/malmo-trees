import { useEffect, useState, type RefObject } from 'react';
import * as maplibregl from 'maplibre-gl';
import { useT } from '#src/i18n/useT.ts';
import type { MapRef } from './useMap.ts';

export type LocationNotice =
  | 'outOfBounds'
  | 'denied'
  | 'unavailable'
  | 'timeout';

// Geolocation API error codes: 1 permission denied, 2 position unavailable, 3 timeout.
const errorNotice = (code: number): LocationNotice =>
  code === 1 ? 'denied' : code === 3 ? 'timeout' : 'unavailable';

// Adds the location button, and returns the notice to show when locating fails.
export function useGeolocate(
  mapRef: MapRef,
  containerRef: RefObject<HTMLDivElement | null>,
) {
  const { t } = useT();
  const [notice, setNotice] = useState<{
    kind: LocationNotice;
    id: number;
  } | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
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
  }, [mapRef]);

  // MapLibre sets its button's label once, so a language change sets it again here.
  useEffect(() => {
    const button = containerRef.current?.querySelector<HTMLButtonElement>(
      '.maplibregl-ctrl-geolocate',
    );
    if (!button) return;
    const label = button.disabled ? t.location.notAvailable : t.location.findMe;
    button.title = label;
    button.setAttribute('aria-label', label);
  }, [containerRef, t]);

  return { notice, clearNotice: () => setNotice(null) };
}
