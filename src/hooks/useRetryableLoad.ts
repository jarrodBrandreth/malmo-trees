import { useEffect, useEffectEvent, useState } from 'react';

export type LoadStatus<T> =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; data: T };

type Options<T> = {
  // What is loaded. A new key starts a new load.
  key: string | number;
  load: () => Promise<T>;
  // Names what failed in the console
  name: string;
  // true: load nothing
  skip?: boolean;
  // true: wait until the browser has nothing else to do
  idle?: boolean;
  // true: a failed load stays 'loading' instead of 'error', for a load nobody is waiting on
  quiet?: boolean;
};

// Runs `run` once the browser has nothing else to do. Returns a function that cancels it.
// Safari has no requestIdleCallback: it waits 2 s instead.
function whenIdle(run: () => void) {
  if ('requestIdleCallback' in window) {
    const id = requestIdleCallback(run, { timeout: 5000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 2000);
  return () => clearTimeout(id);
}

// Loads data, and again with retry() after an error.
// Each result is stored with the key and attempt it belongs to, so a slow, older load is never shown.
export function useRetryableLoad<T>({
  key,
  load,
  name,
  skip = false,
  idle = false,
  quiet = false,
}: Options<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string | number;
    attempt: number;
    status: LoadStatus<T>;
  } | null>(null);
  const status =
    result?.key === key && result.attempt === attempt ? result.status : null;
  const ready = status?.state === 'ready';
  const run = useEffectEvent(load);

  useEffect(() => {
    if (skip || ready) return;
    let current = true; // false once the key or options change, so a slow load can't win
    const start = () =>
      run().then(
        (data) => {
          if (current)
            setResult({ key, attempt, status: { state: 'ready', data } });
        },
        (error: unknown) => {
          console.error(`${name} failed to load`, error);
          if (current && !quiet)
            setResult({ key, attempt, status: { state: 'error' } });
        },
      );
    let cancelIdle: (() => void) | undefined;
    if (idle) cancelIdle = whenIdle(start);
    else start();
    return () => {
      current = false;
      cancelIdle?.();
    };
  }, [key, attempt, skip, ready, idle, quiet, name]);

  return {
    status: status ?? ({ state: 'loading' } as LoadStatus<T>),
    retry: () => setAttempt((n) => n + 1),
  };
}
