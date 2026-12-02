import { useId } from 'react';
import { LoadError } from '#src/components/load-error/LoadError.tsx';
import { Switch } from '#src/components/switch/Switch.tsx';
import { ToolbarMenu } from '#src/components/toolbar-menu/ToolbarMenu.tsx';
import {
  ArrowIcon,
  ChartIcon,
  HourGlassIcon,
} from '#src/components/ui-icons/index.ts';
import { VisuallyHidden } from '#src/components/visually-hidden/VisuallyHidden.tsx';
import { formatters } from '#src/i18n/format.ts';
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
  const { status, retry } = useTreeStats(open);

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
            <VisuallyHidden>{t.stats.showOnMap}</VisuallyHidden>
          </span>
          <ArrowIcon className={styles.arrow} />
        </button>
      </li>
    );

  return (
    <ToolbarMenu
      id={panelId}
      open={open}
      onOpenChange={onOpenChange}
      icon={<ChartIcon />}
      openLabel={t.stats.open}
      closeLabel={t.stats.close}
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
        <LoadError
          className={styles.message}
          message={t.stats.loadFailed}
          retryLabel={t.stats.retry}
          onRetry={retry}
        />
      )}

      {status.state === 'ready' && (
        <>
          <p className={styles.total}>
            {t.stats.total(status.data.totals.trees)}
          </p>
          <ul className={styles.records}>
            {record(
              t.stats.oldest,
              status.data.records.oldest,
              t.stats.plantedAround(status.data.records.oldest?.value ?? 0),
            )}
            {record(
              t.stats.widestTrunk,
              status.data.records.widestTrunk,
              format.length(
                status.data.records.widestTrunk?.value,
                'centimeter',
              ).text,
            )}
          </ul>
          {status.data.historic.length > 0 && (
            <Switch
              className={styles.toggle}
              pressed={historicShown}
              onPressedChange={(on) =>
                onHistoricChange(on ? status.data.historic : null)
              }
            >
              <HourGlassIcon className={styles.hourglass} />
              {t.stats.historic(
                status.data.historic.length,
                HISTORIC_BEFORE_YEAR,
              )}
            </Switch>
          )}
        </>
      )}
    </ToolbarMenu>
  );
}
