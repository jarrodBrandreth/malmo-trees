import { useId, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import {
  CATEGORY_COLORS,
  HISTORIC_COLOR,
  TREE_OPACITY,
} from '#src/components/map-view/trees.ts';
import { MenuPanel } from '#src/components/menu-panel/MenuPanel.tsx';
import { LegendIcon } from '#src/components/ui-icons/index.ts';
import { useClickOutside } from '#src/hooks/useClickOutside.ts';
import { useT } from '#src/i18n/useT.ts';
import { HISTORIC_BEFORE_YEAR } from '#src/shared/tree-data.ts';
import styles from './map-legend.module.css';

const panelId = 'legend-panel';
const categories = ['deciduous', 'conifer', 'unknown'] as const;

type MapLegendProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Adds the amber dots while the stats panel's highlight is on
  historicShown: boolean;
};

// A button that shows what the dot colours and sizes on the map mean.
// Its button, Esc, or a press anywhere outside it closes it.
export function MapLegend({
  open,
  onOpenChange,
  historicShown,
}: MapLegendProps) {
  const { t, treeLabel } = useT();
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useClickOutside(rootRef, open, () => onOpenChange(false));

  // Esc only while focus is on the legend, so it doesn't also close a tree panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    onOpenChange(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={onKeyDown}>
      <IconButton
        ref={buttonRef}
        floating
        aria-label={open ? t.legend.close : t.legend.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
      >
        <LegendIcon />
      </IconButton>
      <MenuPanel
        id={panelId}
        open={open}
        aria-labelledby={titleId}
        className={styles.panel}
        style={{ '--dot-opacity': TREE_OPACITY } as CSSProperties}
      >
        <h2 id={titleId} className={styles.title}>
          {t.legend.title}
        </h2>
        <ul className={styles.list}>
          {categories.map((category) => (
            <li key={category} className={styles.item}>
              <span className={styles.swatch} aria-hidden="true">
                <span
                  className={styles.dot}
                  style={{ backgroundColor: CATEGORY_COLORS[category] }}
                />
              </span>
              {treeLabel('category', category)}
            </li>
          ))}
          {historicShown && (
            <li className={styles.item}>
              <span className={styles.swatch} aria-hidden="true">
                <span
                  className={styles.dot}
                  style={{ backgroundColor: HISTORIC_COLOR }}
                />
              </span>
              {t.legend.historic(HISTORIC_BEFORE_YEAR)}
            </li>
          )}
          <li className={styles.item}>
            <span className={styles.swatch} aria-hidden="true">
              <span className={`${styles.dot} ${styles.small}`} />
              <span className={`${styles.dot} ${styles.large}`} />
            </span>
            {t.legend.size}
          </li>
        </ul>
      </MenuPanel>
    </div>
  );
}
