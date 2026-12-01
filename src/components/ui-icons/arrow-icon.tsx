import { Icon, type IconProps } from './icon.tsx';

export function ArrowIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 12l14 0" />
      <path d="M15 16l4 -4" />
      <path d="M15 8l4 4" />
    </Icon>
  );
}
