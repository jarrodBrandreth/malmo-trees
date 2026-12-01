import { Icon, type IconProps } from './icon.tsx';

// A list whose bullets are dots of different sizes, like the map legend's entries.
export function LegendIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="5" cy="6" r="1.5" fill="currentColor" />
      <circle cx="5" cy="12" r="2" fill="currentColor" />
      <circle cx="5" cy="18" r="1" fill="currentColor" />
      <path d="M10 6h10" />
      <path d="M10 12h10" />
      <path d="M10 18h10" />
    </Icon>
  );
}
