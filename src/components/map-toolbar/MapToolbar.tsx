import { useState } from 'react';
import { MainMenu } from '#src/components/main-menu/MainMenu.tsx';
import { StatsMenu } from '#src/components/stats-menu/StatsMenu.tsx';
import type {
  TreeRecord,
  TreeRecordWithDetails,
} from '#src/shared/tree-data.ts';
import styles from './map-toolbar.module.css';

type Panel = 'stats' | 'main';

type MapToolbarProps = {
  onGoTo: (tree: TreeRecordWithDetails) => void;
  historicShown: boolean;
  onHistoricChange: (trees: TreeRecord[] | null) => void;
};

// The buttons in the top-right corner. Only one of their panels is open at a time.
export function MapToolbar({
  onGoTo,
  historicShown,
  onHistoricChange,
}: MapToolbarProps) {
  const [openPanel, setOpenPanel] = useState<Panel | null>(null);
  const toggle = (panel: Panel) => (open: boolean) =>
    setOpenPanel((current) =>
      open ? panel : current === panel ? null : current,
    );

  return (
    <div className={styles.toolbar}>
      <StatsMenu
        open={openPanel === 'stats'}
        onOpenChange={toggle('stats')}
        // Closes the stats, so they don't cover the tree on a small screen.
        onGoTo={(tree) => {
          setOpenPanel(null);
          onGoTo(tree);
        }}
        historicShown={historicShown}
        onHistoricChange={onHistoricChange}
      />
      <MainMenu open={openPanel === 'main'} onOpenChange={toggle('main')} />
    </div>
  );
}
