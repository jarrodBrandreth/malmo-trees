import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { LegendList } from '#src/components/legend-list/LegendList.tsx';
import { MenuPanel } from '#src/components/menu-panel/MenuPanel.tsx';
import { SegmentedControl } from '#src/components/segmented-control/SegmentedControl.tsx';
import { formatters } from '#src/components/tree-panel/format.ts';
import {
  CloseIcon,
  LeafIcon,
  MenuIcon,
  SettingsIcon,
} from '#src/components/ui-icons/index.ts';
import { controlSizes } from '#src/control-size/control-size.ts';
import { useControlSize } from '#src/control-size/useControlSize.ts';
import { useClickOutside } from '#src/hooks/useClickOutside.ts';
import { messages, type Lang } from '#src/i18n/messages.ts';
import { useT } from '#src/i18n/useT.ts';
import { useTheme } from '#src/theme/useTheme.ts';
import { treeMeta } from '#src/utils/load-tree-data.ts';
import styles from './main-menu.module.css';

const panelId = 'main-menu-panel';
const langs = Object.keys(messages) as Lang[];
const themes = ['light', 'dark'] as const;

type MainMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// The main menu: a button that opens the legend and the settings.
// Its button, the close button, Esc, or a press anywhere outside it closes it.
export function MainMenu({ open, onOpenChange }: MainMenuProps) {
  const i18n = useT();
  const { t, lang, setLang } = i18n;
  const { theme, setTheme } = useTheme();
  const { size, setSize } = useControlSize();
  const legendId = useId();
  const settingsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useClickOutside(rootRef, open, () => onOpenChange(false));

  // Focus goes to the close button, so a keyboard user can leave straight away or tab on.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  const close = () => {
    onOpenChange(false);
    buttonRef.current?.focus();
  };

  // Esc only while focus is in here, so it doesn't also close a tree panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) close();
  };

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={onKeyDown}>
      <IconButton
        ref={buttonRef}
        floating
        aria-label={open ? t.menu.close : t.menu.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
      >
        <MenuIcon />
      </IconButton>
      <MenuPanel
        id={panelId}
        open={open}
        aria-label={t.menu.label}
        className={styles.panel}
      >
        <IconButton
          ref={closeRef}
          className={styles.close}
          aria-label={t.menu.close}
          onClick={close}
        >
          <CloseIcon />
        </IconButton>

        <section aria-labelledby={legendId} className={styles.section}>
          <h2 id={legendId} className={styles.heading}>
            <LeafIcon className={styles.headingIcon} />
            {t.legend.title}
          </h2>
          <LegendList />
        </section>

        <section aria-labelledby={settingsId} className={styles.section}>
          <h2 id={settingsId} className={styles.heading}>
            <SettingsIcon className={styles.headingIcon} />
            {t.settings.title}
          </h2>
          <SegmentedControl
            label={t.settings.language}
            // Each language in its own name, read in that language.
            options={langs.map((l) => ({
              value: l,
              label: t.language[l],
              lang: l,
            }))}
            value={lang}
            onChange={setLang}
          />
          <SegmentedControl
            label={t.settings.theme}
            options={themes.map((value) => ({ value, label: t.theme[value] }))}
            value={theme}
            onChange={setTheme}
          />
          <SegmentedControl
            label={t.settings.controlSize}
            options={controlSizes.map((value) => ({
              value,
              label: t.controlSize[value],
            }))}
            value={size}
            onChange={setSize}
          />
        </section>

        {treeMeta.updated && (
          <p className={styles.updated}>
            {t.menu.dataFrom(formatters(i18n).date(treeMeta.updated).text)}
          </p>
        )}
      </MenuPanel>
    </div>
  );
}
