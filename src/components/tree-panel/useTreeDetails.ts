import {
  useRetryableLoad,
  type LoadStatus,
} from '#src/hooks/useRetryableLoad.ts';
import type { TreeDetails } from '#src/shared/tree-data.ts';
import { loadTreeDetails } from '#src/utils/load-tree-data.ts';

// Loads one tree's details. retry() loads them again after an error.
// known: details the caller already has; then nothing is loaded.
// Ready with null: the tree has no details.
export function useTreeDetails(id: number, known?: TreeDetails) {
  const { status, retry } = useRetryableLoad({
    key: id,
    load: () => loadTreeDetails(id),
    name: `Details for tree ${id}`,
    skip: known != null,
  });
  const shown: LoadStatus<TreeDetails | null> = known
    ? { state: 'ready', data: known }
    : status;
  return { status: shown, retry };
}
