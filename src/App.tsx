import { useState } from 'react';
import type { Cover } from './components/map-view/keep-visible.ts';
import { MapView } from './components/map-view/MapView.tsx';
import type { SelectedTree } from './components/map-view/pick-tree.ts';
import { SettingsMenu } from './components/settings-menu/SettingsMenu.tsx';
import { TreePanel } from './components/tree-panel/TreePanel.tsx';

export function App() {
  const [selected, setSelected] = useState<SelectedTree | null>(null);
  const [cover, setCover] = useState<Cover | null>(null);

  return (
    <>
      <MapView selected={selected} onSelect={setSelected} cover={cover} />
      <SettingsMenu />
      {selected && (
        <TreePanel
          tree={selected}
          onClose={() => setSelected(null)}
          onCoverChange={setCover}
        />
      )}
    </>
  );
}
