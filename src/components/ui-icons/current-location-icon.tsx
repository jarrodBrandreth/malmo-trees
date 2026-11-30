import { Icon, type IconProps } from './icon.tsx';

export function CurrentLocationIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
      <path d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0" />
      <path d="M12 2l0 2" />
      <path d="M12 20l0 2" />
      <path d="M20 12l2 0" />
      <path d="M2 12l2 0" />
    </Icon>
  );
}
