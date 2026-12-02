import { Icon, type IconProps } from './icon.tsx';

// Three lines: the button that opens the main menu.
export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 6l16 0" />
      <path d="M4 12l16 0" />
      <path d="M4 18l16 0" />
    </Icon>
  );
}
