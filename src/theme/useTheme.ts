import { use } from 'react';
import { ThemeContext, type ThemeState } from './context.ts';

// The current theme and a way to switch it: `const { theme, toggleTheme } = useTheme()`
export function useTheme(): ThemeState {
  const state = use(ThemeContext);
  if (!state) throw new Error('useTheme() must be used inside <ThemeProvider>');
  return state;
}
