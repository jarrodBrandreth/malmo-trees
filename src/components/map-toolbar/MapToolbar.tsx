import { useState } from 'react';
import { MapLegend } from '#src/components/map-legend/MapLegend.tsx';
import { SettingsMenu } from '#src/components/settings-menu/SettingsMenu.tsx';
import styles from './map-toolbar.module.css';

type Menu = 'legend' | 'settings';

// The buttons in the top-right corner. Only one of their menus is open at a time.
export function MapToolbar() {
  const [openMenu, setOpenMenu] = useState<Menu | null>(null);
  const toggle = (menu: Menu) => (open: boolean) =>
    setOpenMenu((current) => (open ? menu : current === menu ? null : current));

  return (
    <div className={styles.toolbar}>
      <MapLegend open={openMenu === 'legend'} onOpenChange={toggle('legend')} />
      <SettingsMenu
        open={openMenu === 'settings'}
        onOpenChange={toggle('settings')}
      />
    </div>
  );
}
