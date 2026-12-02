import { Icon, type IconProps } from './icon.tsx';

// A leaf: the heading icon for the map legend.
export function LeafIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 21c.5 -4.5 2.5 -8 7 -10" />
      <path d="M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3l.014 0" />
    </Icon>
  );
}
