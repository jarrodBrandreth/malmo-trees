import { useRetryableLoad } from '#src/hooks/useRetryableLoad.ts';
import { loadTreeStats } from '#src/utils/load-tree-data.ts';

// Loads stats.json while the browser is idle, so the panel is ready before it opens.
// If the panel opens first, it loads straight away. A failed idle load stays quiet,
// and opening the panel tries again. retry() loads again after an error.
export function useTreeStats(open: boolean) {
  return useRetryableLoad({
    key: 'stats',
    load: loadTreeStats,
    name: 'Tree stats',
    idle: !open,
    quiet: !open,
  });
}
