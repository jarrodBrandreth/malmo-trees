import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ThemeContext } from './context.ts';
import {
  applyTheme,
  onSystemThemeChange,
  savedTheme,
  saveTheme,
  systemTheme,
  type Theme,
} from './theme.ts';

export function ThemeProvider({ children }: { children: ReactNode }) {
  // null until the user toggles. Until then the theme follows the system, live.
  const [saved, setSaved] = useState<Theme | null>(savedTheme);
  const system = useSyncExternalStore(onSystemThemeChange, systemTheme);
  const theme = saved ?? system;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    setSaved(next);
  };

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}
