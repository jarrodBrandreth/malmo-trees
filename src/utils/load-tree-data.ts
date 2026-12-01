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
import { publicUrl } from '#src/utils/public-url.ts';

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(publicUrl(path), init);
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

// meta.json keeps its name across imports, so 'no-cache' makes the browser
// check with the server each time instead of reusing an old copy.
const loadMetaOnce = cached(() =>
  fetchJson<TreeMeta>(treeDataPaths.meta, { cache: 'no-cache' }),
);
export const loadMeta = () => loadMetaOnce(null);

// ?v= changes whenever the labels change, so the browser can't serve old ones.
export const loadTreeLocale = cached(async (lang: string) => {
  const { localesVersion } = await loadMeta();
  const version = encodeURIComponent(localesVersion);
  return fetchJson<TreeLocale>(`${treeDataPaths.locale(lang)}?v=${version}`);
});

// ?v= changes whenever the stats change, so the browser can't serve old ones.
const loadStatsOnce = cached(async () => {
  const { statsVersion } = await loadMeta();
  const version = encodeURIComponent(statsVersion);
  return fetchJson<TreeStats>(`${treeDataPaths.stats}?v=${version}`);
});
export const loadTreeStats = () => loadStatsOnce(null);

// ?v= changes whenever any tree's details change, so the browser can't serve old ones.
const loadDetailsChunk = cached(async (chunk: number) => {
  const { detailsVersion } = await loadMeta();
  const version = encodeURIComponent(detailsVersion);
  return fetchJson<TreeDetailsChunk>(
    `${treeDataPaths.details(chunk)}?v=${version}`,
  );
});

// One tree's details, or null if its chunk has no entry for it.
// Trees in the same chunk share one fetch.
export async function loadTreeDetails(id: number): Promise<TreeDetails | null> {
  const { chunkSize } = await loadMeta();
  const chunk = await loadDetailsChunk(chunkFor(id, chunkSize));
  return Object.hasOwn(chunk, id) ? chunk[id] : null;
}
