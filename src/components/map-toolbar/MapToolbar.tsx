import { useState } from 'react';
import { MapLegend } from '#src/components/map-legend/MapLegend.tsx';
import { SettingsMenu } from '#src/components/settings-menu/SettingsMenu.tsx';
import { StatsMenu } from '#src/components/stats-menu/StatsMenu.tsx';
import type {
  TreeRecord,
  TreeRecordWithDetails,
} from '#src/shared/tree-data.ts';
import styles from './map-toolbar.module.css';

type Menu = 'stats' | 'legend' | 'settings';

type MapToolbarProps = {
  onGoTo: (tree: TreeRecordWithDetails) => void;
  historicShown: boolean;
  onHistoricChange: (trees: TreeRecord[] | null) => void;
};

// The buttons in the top-right corner. Only one of their menus is open at a time.
export function MapToolbar({
  onGoTo,
  historicShown,
  onHistoricChange,
}: MapToolbarProps) {
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const toggle = (menu: Menu) => (open: boolean) =>
    setOpenMenu((current) => (open ? menu : current === menu ? null : current));

  return (
    <div className={styles.toolbar}>
      <StatsMenu
        open={openMenu === 'stats'}
        onOpenChange={toggle('stats')}
        // Closes the stats, so they don't cover the tree on a small screen.
        onGoTo={(tree) => {
          setOpenMenu(null);
          onGoTo(tree);
        }}
        historicShown={historicShown}
        onHistoricChange={onHistoricChange}
      />
      <MapLegend
        open={openMenu === 'legend'}
        onOpenChange={toggle('legend')}
        historicShown={historicShown}
      />
      <SettingsMenu
        open={openMenu === 'settings'}
        onOpenChange={toggle('settings')}
      />
    </div>
  );
}
