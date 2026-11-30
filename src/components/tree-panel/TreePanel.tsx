import { useId, useRef, useState, type PointerEvent } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import type { SelectedTree } from '#src/components/map-view/pick-tree.ts';
import { CloseIcon } from '#src/components/ui-icons/index.ts';
import { useT } from '#src/i18n/useT.ts';
import type { TreeDetails } from '#src/shared/tree-data.ts';
import styles from './tree-panel.module.css';
import { useTreeDetails } from './useTreeDetails.ts';

// Below this width the panel is a bottom sheet. Keep in sync with tree-panel.module.css.
const SHEET_QUERY = '(max-width: 767.98px)';
// How far a finger must move on the sheet's top to count as a swipe, in pixels
const SWIPE_PX = 24;

const NO_VALUE = '–'; // until step 5 adds the unknown and no data texts
const LOADING_VALUE = '…';

type TreePanelProps = {
  tree: SelectedTree;
  onClose: () => void;
};

// Name and category from the map tiles show at once; the rest loads from the detail chunks.
// Phone: a sheet that opens short and expands. Wide screen: a panel on the left with everything.
export function TreePanel({ tree, onClose }: TreePanelProps) {
  const { t, treeLabel } = useT();
  const [expanded, setExpanded] = useState(false);
  const { status, retry } = useTreeDetails(tree.id);
  const swipeStartY = useRef<number | null>(null);
  const titleId = useId();
  const detailsId = useId();

  const { scientific_name, category, crown_diameter_m } = tree.tile;
  // treeLabel gives back the code when there is no label, so then there is no common name.
  const commonName = scientific_name
    ? treeLabel('scientific_name', scientific_name)
    : null;
  const latinName =
    scientific_name && commonName !== scientific_name ? scientific_name : null;

  const detail = (key: keyof TreeDetails, coded = false) => {
    if (status.state === 'loading') return LOADING_VALUE;
    const value = status.state === 'ready' ? status.details?.[key] : null;
    if (value == null) return NO_VALUE;
    return coded ? treeLabel(key, String(value)) : String(value);
  };
  const f = t.treePanel.fields;
  const rows: [label: string, value: string][] = [
    [f.type, detail('type', true)],
    [f.vitality, detail('vitality')],
    [f.ground_cover, detail('ground_cover', true)],
    [f.origin, detail('origin', true)],
    [f.planting_year, detail('planting_year')],
    [f.trunk_diameter_cm, detail('trunk_diameter_cm')],
    [
      f.crown_diameter_m,
      crown_diameter_m == null ? NO_VALUE : String(crown_diameter_m),
    ],
    [f.survey_date, detail('survey_date')],
  ];

  // Swipe up on the sheet's top to expand; swipe down to shrink, then to close.
  const onPointerDown = (event: PointerEvent) => {
    swipeStartY.current = event.clientY;
  };
  const onPointerUp = (event: PointerEvent) => {
    const startY = swipeStartY.current;
    swipeStartY.current = null;
    if (startY == null || !window.matchMedia(SHEET_QUERY).matches) return;
    const moved = event.clientY - startY;
    if (moved < -SWIPE_PX) setExpanded(true);
    else if (moved > SWIPE_PX) {
      if (expanded) setExpanded(false);
      else onClose();
    }
  };

  return (
    <section
      className={styles.panel}
      data-expanded={expanded}
      aria-labelledby={titleId}
    >
      <header
        className={styles.header}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStartY.current = null)}
      >
        <div className={styles.handle} aria-hidden="true" />
        <div className={styles.names}>
          <h2 id={titleId} className={styles.title}>
            {commonName ?? NO_VALUE}
          </h2>
          {latinName && (
            <p className={styles.latin} lang="la">
              {latinName}
            </p>
          )}
          <p className={styles.category}>
            {category ? treeLabel('category', category) : NO_VALUE}
          </p>
        </div>
        <IconButton
          className={styles.close}
          aria-label={t.treePanel.close}
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
      </header>

      <button
        type="button"
        className={styles.more}
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? t.treePanel.less : t.treePanel.more}
      </button>

      <div id={detailsId} className={styles.details}>
        {status.state === 'error' && (
          <p className={styles.error}>
            {t.treePanel.loadFailed}{' '}
            <button type="button" className={styles.retry} onClick={retry}>
              {t.treePanel.retry}
            </button>
          </p>
        )}
        <dl className={styles.fields} aria-busy={status.state === 'loading'}>
          {rows.map(([label, value]) => (
            <div key={label} className={styles.row}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
