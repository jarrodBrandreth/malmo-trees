// One-time MapLibre setup, run on import.
import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Protocol } from 'pmtiles';

// Lets sources use `pmtiles://` URLs.
const protocol = new Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);

// maplibre-gl v6 loads its web worker from a separate file next to its main bundle.
// Vite's dependency pre-bundling moves the main file, so MapLibre can't find the worker
// ("Worker failed to load"). `?worker&url` makes Vite bundle the worker and give us its URL.
maplibregl.setWorkerUrl(workerUrl);
