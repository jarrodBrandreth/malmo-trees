// Picks the colour theme: the user's saved choice, else the system setting.
// index.html runs the same logic inline before the page paints, so there is no flash. Keep them in sync.

export type Theme = 'light' | 'dark';

const storageKey = 'theme';
const darkQuery = '(prefers-color-scheme: dark)';

const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark';

// Storage can be blocked (private mode, settings), so errors count as no choice.
export function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(storageKey);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // Not saved: the next visit follows the system setting again.
  }
}

export function systemTheme(): Theme {
  return matchMedia(darkQuery).matches ? 'dark' : 'light';
}

// Calls back when the system setting changes. Returns a function that stops listening.
export function onSystemThemeChange(callback: () => void) {
  const query = matchMedia(darkQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

// CSS in index.css picks its colours from this attribute.
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
