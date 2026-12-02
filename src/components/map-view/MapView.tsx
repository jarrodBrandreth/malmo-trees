import { useRef } from 'react';
// the parts of the map MapLibre builds out of HTML
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './map-view.module.css';
import { Notice } from '#src/components/notice/Notice.tsx';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import { useT } from '#src/i18n/useT.ts';
import { useTheme } from '#src/theme/useTheme.ts';
import type { Cover } from './camera.ts';
import type { SelectedTree } from './pick-tree.ts';
import { useCanZoomTo } from './hooks/useCanZoomTo.ts';
import { useFollowSelected } from './hooks/useFollowSelected.ts';
import { useGeolocate } from './hooks/useGeolocate.ts';
import { useHistoric } from './hooks/useHistoric.ts';
import { useMap } from './hooks/useMap.ts';
import { useSelectionRing } from './hooks/useSelectionRing.ts';
import { useTreeClicks } from './hooks/useTreeClicks.ts';

type MapViewProps = {
  selected: SelectedTree | null;
  // Called with the clicked tree, or null for a click on empty map.
  onSelect: (tree: SelectedTree | null) => void;
  // The part of the map the tree panel covers, or null when it's closed.
  cover: Cover | null;
  // Trees planted before 1900 to highlight, or null when the highlight is off.
  historic: TreeRecord[] | null;
  // Called with whether "go to tree" would move the map: zoomed out, or the tree out of view.
  onCanZoomToChange: (can: boolean) => void;
};

export function MapView({
  selected,
  onSelect,
  cover,
  historic,
  onCanZoomToChange,
}: MapViewProps) {
  const selectedId = selected?.id ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const { lang, t } = useT();
  const { theme } = useTheme();

  // useMap first: the other hooks need the map it creates.
  const mapRef = useMap(containerRef, { lang, theme, selectedId, historic });
  useTreeClicks(mapRef, onSelect);
  const { notice, clearNotice } = useGeolocate(mapRef, containerRef);
  useSelectionRing(mapRef, selectedId);
  useHistoric(mapRef, historic, cover);
  useFollowSelected(mapRef, selected, cover);
  useCanZoomTo(mapRef, selected, cover, onCanZoomToChange);

  return (
    <>
      <div ref={containerRef} className={styles.map_view} />
      <Notice
        message={notice && t.location[notice.kind]}
        id={notice?.id ?? 0}
        onClose={clearNotice}
      />
    </>
  );
}
