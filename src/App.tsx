import { useState } from 'react';
import type { Cover } from './components/map-view/camera.ts';
import { MapToolbar } from './components/map-toolbar/MapToolbar.tsx';
import { MapView } from './components/map-view/MapView.tsx';
import type { SelectedTree } from './components/map-view/pick-tree.ts';
import { TreePanel } from './components/tree-panel/TreePanel.tsx';
import type { TreeRecord } from './shared/tree-data.ts';

export function App() {
  const [selected, setSelected] = useState<SelectedTree | null>(null);
  const [cover, setCover] = useState<Cover | null>(null);
  // Whether the panel's "go to tree" button would move the map
  const [canZoomTo, setCanZoomTo] = useState(false);
  // Trees planted before 1900 to highlight on the map, or null when the highlight is off
  const [historic, setHistoric] = useState<TreeRecord[] | null>(null);

  return (
    <>
      <MapView
        selected={selected}
        onSelect={setSelected}
        cover={cover}
        historic={historic}
        onCanZoomToChange={setCanZoomTo}
      />
      <MapToolbar
        onGoTo={({ id, lngLat, tile, details }) =>
          setSelected({ id, lngLat, tile, details, goTo: true })
        }
        historicShown={historic != null}
        onHistoricChange={setHistoric}
      />
      {selected && (
        <TreePanel
          tree={selected}
          onClose={() => setSelected(null)}
          canZoomTo={canZoomTo}
          onZoomTo={() => setSelected({ ...selected, goTo: true })}
          onCoverChange={setCover}
        />
      )}
    </>
  );
}
