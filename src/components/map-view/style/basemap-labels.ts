import type { LayerSpecification } from 'maplibre-gl';
import { layers, namedFlavor } from '@protomaps/basemaps';
import type { Lang } from '#src/i18n/messages.ts';
import type { Theme } from '#src/theme/theme.ts';

// A wider halo (outline) than the basemap's default, so text stands out against the trees.
const LABEL_HALO_WIDTH = 2;

// Park, garden and beach names. The basemap's green is too close to the parks and tree dots to read.
// Darker on light, paler on dark, so the text stands apart from the green behind it.
const PARK_LABEL_COLOR: Record<Theme, string> = {
  light: '#145a32',
  dark: '#8fe0b0',
};

// Neighbourhood names. More contrast than the basemap's grey, but still lighter than city names.
const NEIGHBOURHOOD_LABEL_COLOR: Record<Theme, string> = {
  light: '#6e6e6e',
  dark: '#747474',
};

const labelFlavor = (theme: Theme) => {
  const flavor = {
    ...namedFlavor(theme),
    subplace_label: NEIGHBOURHOOD_LABEL_COLOR[theme],
  };
  if (!flavor.pois) return flavor;
  return {
    ...flavor,
    pois: { ...flavor.pois, green: PARK_LABEL_COLOR[theme] },
  };
};

// The basemap's place names in the UI language, with our label colours and halo.
export const basemapLabelLayers = (
  source: string,
  lang: Lang,
  theme: Theme,
): LayerSpecification[] =>
  layers(source, labelFlavor(theme), { lang, labelsOnly: true }).map((layer) =>
    layer.type === 'symbol'
      ? {
          ...layer,
          paint: { ...layer.paint, 'text-halo-width': LABEL_HALO_WIDTH },
        }
      : layer,
  );
