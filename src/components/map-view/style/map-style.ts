import type { StyleSpecification } from 'maplibre-gl';
import { layers, namedFlavor } from '@protomaps/basemaps';
import type { Lang } from '#src/i18n/messages.ts';
import type { TreeRecord } from '#src/shared/tree-data.ts';
import type { Theme } from '#src/theme/theme.ts';
import { publicUrl } from '#src/utils/public-url.ts';
import {
  HISTORIC_SOURCE,
  historicLayer,
  historicSource,
} from '../layers/historic.ts';
import { selectionRingLayers } from '../layers/selection-ring.ts';
import { TREES_SOURCE, treesLayer, treesSource } from '../layers/trees.ts';
import { basemapLabelLayers } from './basemap-labels.ts';

const BASEMAP_SOURCE = 'protomaps';

// Basemap place names follow the UI language and colours follow the theme. Tree layers have no text.
export const mapStyle = (
  lang: Lang,
  theme: Theme,
  selectedId: number | null,
  historic: TreeRecord[] | null,
): StyleSpecification => ({
  version: 8,
  glyphs: publicUrl('fonts/{fontstack}/{range}.pbf'),
  sprite: publicUrl(`sprites/${theme}`),
  sources: {
    [BASEMAP_SOURCE]: {
      type: 'vector',
      url: `pmtiles://${publicUrl('malmo.pmtiles')}`,
      attribution: '© OpenStreetMap',
    },
    [TREES_SOURCE]: treesSource(),
    [HISTORIC_SOURCE]: historicSource(historic),
  },

  // Bottom to top. Trees sit between the basemap and its labels, so labels stay readable.
  layers: [
    ...layers(BASEMAP_SOURCE, namedFlavor(theme)), // no `lang` = no labels
    treesLayer(theme, historic != null),
    historicLayer(theme, historic != null), // above the other trees
    ...selectionRingLayers(selectedId), // above all trees
    ...basemapLabelLayers(BASEMAP_SOURCE, lang, theme),
  ],
});
