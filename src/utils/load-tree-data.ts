// Loads the generated tree data in public/data (built by scripts/trees/import.ts).
// Each file is fetched once per page load. Failed loads are forgotten so the next call retries.

import {
  chunkFor,
  treeDataPaths,
  type TreeDetails,
  type TreeDetailsChunk,
  type TreeLocale,
  type TreeMeta,
  type TreeStats,
} from '#src/shared/tree-data.ts';
import metaJson from '#src/shared/tree-meta.json';
import { publicUrl } from '#src/utils/public-url.ts';

// Bundled at build time (see treeMetaPath), so there's nothing to fetch.
export const treeMeta: TreeMeta = metaJson;

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(publicUrl(path));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return (await response.json()) as T;
}

// The promise is cached, not the result, so calls made at the same time share one fetch.
function cached<K, V>(load: (key: K) => Promise<V>) {
  const cache = new Map<K, Promise<V>>();
  return (key: K) => {
    let promise = cache.get(key);
    if (!promise) {
      promise = load(key);
      promise.catch(() => cache.delete(key));
      cache.set(key, promise);
    }
    return promise;
  };
}

// ?v= changes whenever the labels change, so the browser can't serve old ones.
const localesVersion = encodeURIComponent(treeMeta.localesVersion);
export const loadTreeLocale = cached((lang: string) =>
  fetchJson<TreeLocale>(`${treeDataPaths.locale(lang)}?v=${localesVersion}`),
);

// ?v= changes whenever the stats change, so the browser can't serve old ones.
const statsVersion = encodeURIComponent(treeMeta.statsVersion);
const loadStatsOnce = cached(() =>
  fetchJson<TreeStats>(`${treeDataPaths.stats}?v=${statsVersion}`),
);
export const loadTreeStats = () => loadStatsOnce(null);

// ?v= changes whenever any tree's details change, so the browser can't serve old ones.
const detailsVersion = encodeURIComponent(treeMeta.detailsVersion);
const loadDetailsChunk = cached((chunk: number) =>
  fetchJson<TreeDetailsChunk>(
    `${treeDataPaths.details(chunk)}?v=${detailsVersion}`,
  ),
);

// One tree's details, or null if its chunk has no entry for it.
// Trees in the same chunk share one fetch.
export async function loadTreeDetails(id: number): Promise<TreeDetails | null> {
  const chunk = await loadDetailsChunk(chunkFor(id, treeMeta.chunkSize));
  return Object.hasOwn(chunk, id) ? chunk[id] : null;
}
