import type { ComponentProps } from 'react';
import styles from './menu-panel.module.css';

type MenuPanelProps = ComponentProps<'div'> & { open: boolean };

// The panel a toolbar button opens: slides in from the right edge when open.
// Give it an id for the button's aria-controls, and an aria-label or aria-labelledby.
export function MenuPanel({ open, className, ...props }: MenuPanelProps) {
  return (
    <div
      role="group"
      className={className ? `${styles.panel} ${className}` : styles.panel}
      data-open={open}
      // Closed: off screen, and out of the tab order and accessibility tree.
      inert={!open}
      {...props}
    />
  );
}
