import type { ComponentProps } from 'react';
import styles from './visually-hidden.module.css';

// Text that screen readers read but the screen doesn't show.
export function VisuallyHidden(props: ComponentProps<'span'>) {
  return <span className={styles.hidden} {...props} />;
}
