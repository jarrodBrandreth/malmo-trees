import { createContext } from 'react';
import type { Theme } from './theme.ts';

export type ThemeState = {
  theme: Theme;
  toggleTheme: () => void;
};

// null outside <ThemeProvider>, so useTheme() can say what's wrong.
export const ThemeContext = createContext<ThemeState | null>(null);
