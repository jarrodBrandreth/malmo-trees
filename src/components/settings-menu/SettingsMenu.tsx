import { useEffect, useEffectEvent, useRef } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { MenuPanel } from '#src/components/menu-panel/MenuPanel.tsx';
import { LanguageToggle } from '#src/components/language-toggle/LanguageToggle.tsx';
import { SettingsIcon } from '#src/components/ui-icons/index.ts';
import { ThemeToggle } from '#src/components/theme-toggle/ThemeToggle.tsx';
import { useClickOutside } from '#src/hooks/useClickOutside.ts';
import { useT } from '#src/i18n/useT.ts';
import styles from './settings-menu.module.css';

const panelId = 'settings-panel';

type SettingsMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// A gear button that slides a narrow column of icon buttons in from the right edge.
export function SettingsMenu({ open, onOpenChange }: SettingsMenuProps) {
  const { t } = useT();
  const close = useEffectEvent(() => onOpenChange(false));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useClickOutside(rootRef, open, () => onOpenChange(false));

  useEffect(() => {
    if (!open) return;

    // Move focus to the first button in the panel.
    panelRef.current?.querySelector<HTMLElement>('button')?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div ref={rootRef} className={styles.root}>
      <IconButton
        ref={buttonRef}
        floating
        className={styles.toggle}
        aria-label={open ? t.settings.close : t.settings.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
      >
        <SettingsIcon />
      </IconButton>
      <MenuPanel
        ref={panelRef}
        id={panelId}
        open={open}
        aria-label={t.settings.label}
        className={styles.panel}
      >
        <ThemeToggle />
        <LanguageToggle />
      </MenuPanel>
    </div>
  );
}
