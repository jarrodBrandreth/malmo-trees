import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { MoonIcon, SunIcon } from '#src/components/ui-icons/index.ts';
import { useT } from '#src/i18n/useT.ts';
import { useTheme } from '#src/theme/useTheme.ts';

// The icon shows the theme you switch to; the label is for screen readers.
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useT();
  const isDark = theme === 'dark';

  return (
    <IconButton
      aria-label={isDark ? t.theme.toLight : t.theme.toDark}
      onClick={toggleTheme}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </IconButton>
  );
}
