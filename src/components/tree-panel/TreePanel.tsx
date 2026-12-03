import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import type { Cover } from '#src/components/map-view/camera.ts';
import type { SelectedTree } from '#src/components/map-view/pick-tree.ts';
import { LoadError } from '#src/components/load-error/LoadError.tsx';
import { CloseIcon, ZoomIcon } from '#src/components/ui-icons/index.ts';
import { VisuallyHidden } from '#src/components/visually-hidden/VisuallyHidden.tsx';
import { useT } from '#src/i18n/useT.ts';
import { formatters, type Shown } from '#src/i18n/format.ts';
import styles from './tree-panel.module.css';
import { useTreeDetails } from './useTreeDetails.ts';

// Below this width the panel is a bottom sheet. Keep in sync with tree-panel.module.css.
const SHEET_QUERY = '(max-width: 767.98px)';
// How far a finger must move on the sheet's top to count as a swipe, in pixels
const SWIPE_PX = 24;

type TreePanelProps = {
  tree: SelectedTree;
  onClose: () => void;
  // Whether "go to tree" would move the map. The button hides when it wouldn't.
  canZoomTo: boolean;
  // Flies the map to the tree and zooms in on it.
  onZoomTo: () => void;
  // Called whenever the panel's size changes, and with null when it closes.
  onCoverChange: (cover: Cover | null) => void;
};

// Name and category from the map tiles show at once; the rest loads from the detail chunks.
// Phone: a sheet that opens short and expands. Wide screen: a panel on the left with everything.
export function TreePanel({
  tree,
  onClose,
  canZoomTo,
  onZoomTo,
  onCoverChange,
}: TreePanelProps) {
  const i18n = useT();
  const { t } = i18n;
  const format = formatters(i18n);
  const [expanded, setExpanded] = useState(false);
  // Off until the first expand or shrink, so the sheet doesn't slide while it first measures itself.
  const [animate, setAnimate] = useState(false);
  const expandedRef = useRef(expanded);
  const measureRef = useRef<() => void>(null);
  const { status, retry } = useTreeDetails(tree.id, tree.details);
  const panelRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const swipeStartY = useRef<number | null>(null);
  const titleId = useId();
  const detailsId = useId();

  // Tells the map how much of it the panel covers, so the map can keep the tree in view.
  // The sheet always holds its details. Shrunk, it moves down by their height (--hidden),
  // so expanding is a slide with transform: cheap, and the map doesn't follow every frame.
  // A layout effect, so --hidden is set before the first paint.
  const reportCover = useEffectEvent(onCoverChange);
  useLayoutEffect(() => {
    const panel = panelRef.current!;
    const details = detailsRef.current!;
    const sheet = window.matchMedia(SHEET_QUERY);
    // The last size reported, so a measure that finds no change doesn't move the map again.
    let last: Cover | null = null;
    const measure = () => {
      const hidden = details.getBoundingClientRect().height;
      panel.style.setProperty('--hidden', `${hidden}px`);
      // Sizes, not positions: mid-slide, the transform would move the position.
      const rect = panel.getBoundingClientRect();
      const cover: Cover = sheet.matches
        ? {
            side: 'bottom',
            size: rect.height - (expandedRef.current ? 0 : hidden),
          }
        : { side: 'left', size: rect.right };
      if (last && last.side === cover.side && last.size === cover.size) return;
      last = cover;
      reportCover(cover);
    };
    measureRef.current = measure;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    observer.observe(details);
    sheet.addEventListener('change', measure);
    return () => {
      measureRef.current = null;
      observer.disconnect();
      sheet.removeEventListener('change', measure);
      reportCover(null);
    };
  }, []);

  // Expanding doesn't resize the panel, so no observer sees it. The map gets the new size
  // at once and moves while the sheet slides.
  useLayoutEffect(() => {
    expandedRef.current = expanded;
    measureRef.current?.();
  }, [expanded]);

  const toggle = (next: boolean) => {
    setAnimate(true);
    setExpanded(next);
  };

  // When the panel closes, focus goes back to where it was before it opened (usually the map).
  // Only if focus was in the panel: a click elsewhere has already put it where the user wants.
  useEffect(() => {
    const panel = panelRef.current!;
    const before = document.activeElement;
    return () => {
      const now = document.activeElement;
      const lost = !now || now === document.body || panel.contains(now);
      if (lost && before instanceof HTMLElement) before.focus();
    };
  }, []);

  // Each click on a tree moves focus to the panel, so screen readers read its name.
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, [tree]);

  // Esc closes the panel while focus is in it or on the map.
  // Elsewhere, like the main menu, Esc belongs to that control.
  const close = useEffectEvent(onClose);
  useEffect(() => {
    const panel = panelRef.current!;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      const target = event.target;
      const ours =
        target === document.body ||
        (target instanceof Node && panel.contains(target)) ||
        (target instanceof Element && target.closest('.maplibregl-map'));
      if (ours) close();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const { scientific_name, category, crown_diameter_m } = tree.tile;
  const name = format.name(scientific_name);
  const categoryShown = format.coded('category', category);
  const f = t.treePanel.fields;

  // While loading, every detail row shows the loading value. After an error they show no data.
  const details = status.state === 'ready' ? status.data : null;
  const detail = (shown: Shown) =>
    status.state === 'loading' ? format.loading : shown;
  // The panel shows the rows in this order.
  const rows: [label: string, value: Shown][] = [
    [f.origin, detail(format.coded('origin', details?.origin))],
    [f.planting_year, detail(format.year(details?.planting_year))],
    [f.type, detail(format.coded('type', details?.type))],
    [
      f.trunk_diameter_cm,
      detail(format.length(details?.trunk_diameter_cm, 'centimeter')),
    ],
    [f.crown_diameter_m, format.length(crown_diameter_m, 'meter')], // from the tile, never loading
    [f.vitality, detail(format.vitality(details?.vitality))],
    [
      f.ground_cover,
      detail(format.coded('ground_cover', details?.ground_cover)),
    ],
    [f.survey_date, detail(format.date(details?.survey_date))],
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
    if (moved < -SWIPE_PX) toggle(true);
    else if (moved > SWIPE_PX) {
      if (expanded) toggle(false);
      else onClose();
    }
  };

  return (
    <section
      ref={panelRef}
      tabIndex={-1} // focusable from code only, not with Tab
      className={styles.panel}
      data-expanded={expanded}
      data-animate={animate}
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
          <h2 id={titleId} className={styles.title} data-kind={name.title.kind}>
            {name.title.text}
          </h2>
          {name.latin && (
            <p className={styles.latin} lang="la">
              {name.latin}
            </p>
          )}
          <p className={styles.category} data-kind={categoryShown.kind}>
            {/* On its own, "Okänt" or "Ingen uppgift" wouldn't say what is missing. */}
            {categoryShown.kind === 'value'
              ? categoryShown.text
              : `${f.category}: ${categoryShown.text}`}
          </p>
        </div>
        {canZoomTo && (
          <IconButton
            className={styles.zoom}
            aria-label={t.treePanel.zoomTo}
            title={t.treePanel.zoomTo}
            onClick={onZoomTo}
          >
            <ZoomIcon />
          </IconButton>
        )}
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
        onClick={() => toggle(!expanded)}
      >
        {expanded ? t.treePanel.less : t.treePanel.more}
      </button>

      <div ref={detailsRef} id={detailsId} className={styles.details}>
        {status.state === 'error' && (
          <LoadError
            className={styles.error}
            message={t.treePanel.loadFailed}
            retryLabel={t.treePanel.retry}
            onRetry={retry}
          />
        )}
        <dl className={styles.fields} aria-busy={status.state === 'loading'}>
          {rows.map(([label, value]) => (
            <div key={label} className={styles.row}>
              <dt>{label}</dt>
              <dd data-kind={value.kind}>
                {value.kind === 'none' ? (
                  // A dash on screen; screen readers hear the words instead.
                  <>
                    <span aria-hidden="true">–</span>
                    <VisuallyHidden>{value.text}</VisuallyHidden>
                  </>
                ) : (
                  value.text
                )}
                {/* After the word, so every value starts in line. */}
                {value.vitality != null && (
                  <span
                    className={styles.dot}
                    data-level={value.vitality}
                    aria-hidden="true"
                  />
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
