import { useEffect, useRef, useState } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { LanguageToggle } from '#src/components/language-toggle/LanguageToggle.tsx';
import { SettingsIcon } from '#src/components/ui-icons/index.ts';
import { ThemeToggle } from '#src/components/theme-toggle/ThemeToggle.tsx';
import { useT } from '#src/i18n/useT.ts';
import styles from './settings-menu.module.css';

const panelId = 'settings-panel';

// A gear button that slides a narrow column of icon buttons in from the right edge.
export function SettingsMenu() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    // Move focus to the first button in the panel.
    panelRef.current?.querySelector<HTMLElement>('button')?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    // A press anywhere outside the menu closes it; focus stays where the user pressed.
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={styles.root}>
      <IconButton
        ref={buttonRef}
        className={styles.toggle}
        aria-label={open ? t.settings.close : t.settings.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <SettingsIcon />
      </IconButton>
      <div
        ref={panelRef}
        id={panelId}
        role="group"
        aria-label={t.settings.label}
        className={styles.panel}
        data-open={open}
        // Closed: off screen, and out of the tab order and accessibility tree.
        inert={!open}
      >
        <ThemeToggle />
        <LanguageToggle />
      </div>
    </div>
  );
}
