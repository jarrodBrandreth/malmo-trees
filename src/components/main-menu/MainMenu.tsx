import { useId } from 'react';
import { LegendList } from '#src/components/legend-list/LegendList.tsx';
import { SegmentedControl } from '#src/components/segmented-control/SegmentedControl.tsx';
import { ToolbarMenu } from '#src/components/toolbar-menu/ToolbarMenu.tsx';
import {
  LeafIcon,
  MenuIcon,
  SettingsIcon,
} from '#src/components/ui-icons/index.ts';
import { controlSizes } from '#src/control-size/control-size.ts';
import { useControlSize } from '#src/control-size/useControlSize.ts';
import { formatters } from '#src/i18n/format.ts';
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
export function MainMenu({ open, onOpenChange }: MainMenuProps) {
  const i18n = useT();
  const { t, lang, setLang } = i18n;
  const { theme, setTheme } = useTheme();
  const { size, setSize } = useControlSize();
  const legendId = useId();
  const settingsId = useId();

  return (
    <ToolbarMenu
      id={panelId}
      open={open}
      onOpenChange={onOpenChange}
      icon={<MenuIcon />}
      openLabel={t.menu.open}
      closeLabel={t.menu.close}
      closeButton
      aria-label={t.menu.label}
      className={styles.panel}
    >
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
    </ToolbarMenu>
  );
}
