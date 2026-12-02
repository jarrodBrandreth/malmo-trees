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
  // null until the user picks. Until then the theme follows the system, live.
  const [saved, setSaved] = useState<Theme | null>(savedTheme);
  const system = useSyncExternalStore(onSystemThemeChange, systemTheme);
  const theme = saved ?? system;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = (next: Theme) => {
    saveTheme(next);
    setSaved(next);
  };

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}
