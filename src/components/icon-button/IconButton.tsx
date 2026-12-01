import type { ComponentProps } from 'react';
import styles from './icon-button.module.css';

type IconButtonProps = ComponentProps<'button'> & {
  // Gives the button its own background and shadow, for buttons that sit straight on the map.
  floating?: boolean;
};

// A square, borderless button for icons. Give it an aria-label: the icon alone has no text.
export function IconButton({ className, floating, ...props }: IconButtonProps) {
  const classes = [styles.button, floating && styles.floating, className]
    .filter(Boolean)
    .join(' ');
  return <button type="button" className={classes} {...props} />;
}
