import { Icon, type IconProps } from './icon.tsx';

export function CaretIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 10l6 6l6 -6h-12" />
    </Icon>
  );
}
