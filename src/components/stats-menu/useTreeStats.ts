import { useEffect, useState } from 'react';
import type { TreeStats } from '#src/shared/tree-data.ts';
import { loadTreeStats } from '#src/utils/load-tree-data.ts';

export type StatsStatus =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; stats: TreeStats };

// Runs `run` once the browser has nothing else to do, so the map loads first.
// Returns a function that cancels it. Safari has no requestIdleCallback: it waits 2 s instead.
function whenIdle(run: () => void) {
  if ('requestIdleCallback' in window) {
    const id = requestIdleCallback(run, { timeout: 5000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 2000);
  return () => clearTimeout(id);
}

// Loads stats.json while the browser is idle, so the panel is ready before it opens.
// If the panel opens first, it loads straight away. A failed idle load stays quiet,
// and opening the panel tries again. retry() loads again after an error.
export function useTreeStats(open: boolean) {
  const [attempt, setAttempt] = useState(0);
  // Stored with its attempt, so the result of an earlier, failed attempt is never shown.
  const [result, setResult] = useState<{
    attempt: number;
    status: StatsStatus;
  } | null>(null);
  const ready = result?.status.state === 'ready';

  useEffect(() => {
    if (ready) return;
    let current = true;
    const load = () =>
      loadTreeStats().then(
        (stats) => {
          if (current)
            setResult({ attempt, status: { state: 'ready', stats } });
        },
        (error: unknown) => {
          console.error('Tree stats failed to load', error);
          if (current && open)
            setResult({ attempt, status: { state: 'error' } });
        },
      );
    let cancelIdle: (() => void) | undefined;
    if (open) load();
    else cancelIdle = whenIdle(load);
    return () => {
      current = false;
      cancelIdle?.();
    };
  }, [open, ready, attempt]);

  const status: StatsStatus =
    result && (ready || result.attempt === attempt)
      ? result.status
      : { state: 'loading' };
  return { status, retry: () => setAttempt((n) => n + 1) };
}
