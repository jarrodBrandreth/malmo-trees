import type { LngLatBoundsLike, LngLatLike } from 'maplibre-gl';

// Where the map opens: central Malmö.
export const START_CENTER: LngLatLike = [13.0, 55.605];
export const START_ZOOM = 12;
// Don't zoom out past the map area.
export const MIN_ZOOM = 10;
// The basemap tiles stop at z15 and the tree tiles at z14. MapLibre stretches both up to here.
export const MAX_ZOOM = 20;
// The area the basemap tiles cover.
export const MAX_BOUNDS: LngLatBoundsLike = [
  [12.82, 55.458],
  [13.24, 55.702],
];
