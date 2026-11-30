import { useState } from 'react';
import { MapView } from './components/map-view/MapView.tsx';
import type { SelectedTree } from './components/map-view/pick-tree.ts';
import { SettingsMenu } from './components/settings-menu/SettingsMenu.tsx';
import { TreePanel } from './components/tree-panel/TreePanel.tsx';

export function App() {
  const [selected, setSelected] = useState<SelectedTree | null>(null);

  return (
    <>
      <MapView selectedId={selected?.id ?? null} onSelect={setSelected} />
      <SettingsMenu />
      {selected && (
        <TreePanel tree={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
