import { useEffect, useState } from 'react';
import type { TreeDetails } from '#src/shared/tree-data.ts';
import { loadTreeDetails } from '#src/utils/load-tree-data.ts';

export type DetailsStatus =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; details: TreeDetails | null }; // null: the tree has no details

// Loads one tree's details. retry() loads them again after an error.
export function useTreeDetails(id: number) {
  const [attempt, setAttempt] = useState(0);
  // Stored with the tree and attempt it belongs to, so a slow load for an earlier tree is never shown.
  const [result, setResult] = useState<{
    id: number;
    attempt: number;
    status: DetailsStatus;
  } | null>(null);

  useEffect(() => {
    let current = true; // false once the tree changes, so a slow load can't win
    loadTreeDetails(id).then(
      (details) => {
        if (current)
          setResult({ id, attempt, status: { state: 'ready', details } });
      },
      (error: unknown) => {
        console.error(`Details for tree ${id} failed to load`, error);
        if (current) setResult({ id, attempt, status: { state: 'error' } });
      },
    );
    return () => {
      current = false;
    };
  }, [id, attempt]);

  const status: DetailsStatus =
    result?.id === id && result.attempt === attempt
      ? result.status
      : { state: 'loading' };
  return { status, retry: () => setAttempt((n) => n + 1) };
}
