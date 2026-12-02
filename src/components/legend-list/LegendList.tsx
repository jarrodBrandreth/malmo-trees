import type { CSSProperties } from 'react';
import {
  CATEGORY_COLORS,
  HISTORIC_COLOR,
} from '#src/components/map-view/colors.ts';
import { TREE_OPACITY } from '#src/components/map-view/layers/trees.ts';
import { useT } from '#src/i18n/useT.ts';
import { useTheme } from '#src/theme/useTheme.ts';
import { HISTORIC_BEFORE_YEAR } from '#src/shared/tree-data.ts';
import styles from './legend-list.module.css';

const categories = ['deciduous', 'conifer', 'unknown'] as const;

// What the dot colours and sizes on the map mean.
// The amber dots are always listed, with a hint, so the legend doesn't change when they're turned on.
export function LegendList() {
  const { t, treeLabel } = useT();
  const { theme } = useTheme(); // conifers are a lighter teal on the dark theme

  return (
    <ul
      className={styles.list}
      style={{ '--dot-opacity': TREE_OPACITY } as CSSProperties}
    >
      {categories.map((category) => (
        <li key={category} className={styles.item}>
          <span className={styles.swatch} aria-hidden="true">
            <span
              className={styles.dot}
              style={{ backgroundColor: CATEGORY_COLORS[theme][category] }}
            />
          </span>
          {treeLabel('category', category)}
        </li>
      ))}
      <li className={styles.item}>
        <span className={styles.swatch} aria-hidden="true">
          <span
            className={styles.dot}
            style={{ backgroundColor: HISTORIC_COLOR }}
          />
        </span>
        <span>
          {t.legend.historic(HISTORIC_BEFORE_YEAR)}
          <span className={styles.hint}>{t.legend.historicHint}</span>
        </span>
      </li>
      <li className={styles.item}>
        <span className={styles.swatch} aria-hidden="true">
          <span className={`${styles.dot} ${styles.small}`} />
          <span className={`${styles.dot} ${styles.large}`} />
        </span>
        {t.legend.size}
      </li>
    </ul>
  );
}
