import type { ComponentProps } from 'react';
import styles from './icon-button.module.css';

// A square, borderless button for icons. Give it an aria-label: the icon alone has no text.
export function IconButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={className ? `${styles.button} ${className}` : styles.button}
      {...props}
    />
  );
}
