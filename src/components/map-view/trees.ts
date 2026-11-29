import type { StyleSpecification } from 'maplibre-gl';
import { publicUrl } from '../../utils/public-url.ts';

export const treesStyle: Pick<StyleSpecification, 'sources' | 'layers'> = {
  sources: {
    // Built by the trees script in scripts/trees: see its README.
    trees: {
      type: 'vector',
      url: `pmtiles://${publicUrl('data/trees.pmtiles')}`,
      attribution: '© Malmö stad',
    },
  },
  layers: [
    {
      id: 'trees',
      type: 'circle',
      source: 'trees',
      'source-layer': 'trees', // the -l name given to tippecanoe
      paint: {
        'circle-color': [
          'match',
          ['get', 'category'],
          'deciduous',
          '#4c9a2a',
          'conifer',
          '#1f5f3a',
          '#8a8a8a', // unknown category
        ],
        // Small dots when zoomed out, then each tree's real crown size when zoomed in.
        // 0.046 and 1.48 turn metres into pixels at Malmö's latitude at zoom 13 and 18.
        // Trees with no crown size are drawn as 4 m wide.
        'circle-radius': [
          'interpolate',
          ['exponential', 2],
          ['zoom'],
          10,
          1.5,
          13,
          [
            'max',
            2,
            ['*', ['coalesce', ['get', 'crown_diameter_m'], 4], 0.046],
          ],
          18,
          ['max', 2, ['*', ['coalesce', ['get', 'crown_diameter_m'], 4], 1.48]],
        ],
        'circle-opacity': 0.8,
      },
    },
  ],
};
