import { useId, useRef, type KeyboardEvent } from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { MenuPanel } from '#src/components/menu-panel/MenuPanel.tsx';
import { formatters } from '#src/components/tree-panel/format.ts';
import {
  ArrowIcon,
  ChartIcon,
  HourGlassIcon,
} from '#src/components/ui-icons/index.ts';
import { useClickOutside } from '#src/hooks/useClickOutside.ts';
import { useT } from '#src/i18n/useT.ts';
import {
  HISTORIC_BEFORE_YEAR,
  type TreeRecord,
  type TreeRecordWithDetails,
} from '#src/shared/tree-data.ts';
import styles from './stats-menu.module.css';
import { useTreeStats } from './useTreeStats.ts';

const panelId = 'stats-panel';

type StatsMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Called when a record is pressed: the map flies to the tree and opens its panel.
  onGoTo: (tree: TreeRecordWithDetails) => void;
  historicShown: boolean;
  // The trees to highlight, or null to turn the highlight off.
  onHistoricChange: (trees: TreeRecord[] | null) => void;
};

// A button that shows facts about all the trees, worked out by the import (stats.json).
// Its button, Esc, or a press anywhere outside it closes it.
export function StatsMenu({
  open,
  onOpenChange,
  onGoTo,
  historicShown,
  onHistoricChange,
}: StatsMenuProps) {
  const i18n = useT();
  const { t } = i18n;
  const format = formatters(i18n);
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { status, retry } = useTreeStats(open);
  useClickOutside(rootRef, open, () => onOpenChange(false));

  // Esc only while focus is on the stats, so it doesn't also close a tree panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    onOpenChange(false);
    buttonRef.current?.focus();
  };

  // One row per record: what it is, the value, the tree's name, and an arrow to go there.
  const record = (
    label: string,
    tree: TreeRecordWithDetails | null,
    value: string,
  ) =>
    tree && (
      <li>
        <button
          type="button"
          className={styles.record}
          onClick={() => onGoTo(tree)}
        >
          <span className={styles.recordText}>
            <span className={styles.label}>{label}</span>
            <span className={styles.value}>{value}</span>
            <span className={styles.name}>
              {format.name(tree.tile.scientific_name).title.text}
            </span>
            <span className={styles.hidden}>{t.stats.showOnMap}</span>
          </span>
          <ArrowIcon className={styles.arrow} />
        </button>
      </li>
    );

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={onKeyDown}>
      <IconButton
        ref={buttonRef}
        floating
        aria-label={open ? t.stats.close : t.stats.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
      >
        <ChartIcon />
      </IconButton>
      <MenuPanel
        id={panelId}
        open={open}
        aria-labelledby={titleId}
        aria-busy={status.state === 'loading'}
        className={styles.panel}
      >
        <h2 id={titleId} className={styles.title}>
          {t.stats.title}
        </h2>

        {status.state === 'loading' && (
          <p className={styles.message}>{t.stats.loading}</p>
        )}

        {status.state === 'error' && (
          <p className={styles.message}>
            {t.stats.loadFailed}{' '}
            <button type="button" className={styles.retry} onClick={retry}>
              {t.stats.retry}
            </button>
          </p>
        )}

        {status.state === 'ready' && (
          <>
            <p className={styles.total}>
              {t.stats.total(status.stats.totals.trees)}
            </p>
            <ul className={styles.records}>
              {record(
                t.stats.oldest,
                status.stats.records.oldest,
                t.stats.plantedAround(status.stats.records.oldest?.value ?? 0),
              )}
              {record(
                t.stats.widestTrunk,
                status.stats.records.widestTrunk,
                format.length(
                  status.stats.records.widestTrunk?.value,
                  'centimeter',
                ).text,
              )}
            </ul>
            {status.stats.historic.length > 0 && (
              <button
                type="button"
                className={styles.toggle}
                aria-pressed={historicShown}
                onClick={() =>
                  onHistoricChange(historicShown ? null : status.stats.historic)
                }
              >
                <HourGlassIcon className={styles.hourglass} />
                <span className={styles.toggleText}>
                  {t.stats.historic(
                    status.stats.historic.length,
                    HISTORIC_BEFORE_YEAR,
                  )}
                </span>
                <span className={styles.switch} aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </MenuPanel>
    </div>
  );
}
