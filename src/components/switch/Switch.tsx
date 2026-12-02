import type { ComponentProps } from 'react';
import styles from './switch.module.css';

type SwitchProps = Omit<ComponentProps<'button'>, 'onClick'> & {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
};

// A full-width row button with a small on/off switch at the end.
// aria-pressed carries the state for screen readers. Set --switch-on for the "on" colour.
export function Switch({
  pressed,
  onPressedChange,
  className,
  children,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      className={className ? `${styles.button} ${className}` : styles.button}
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      {...props}
    >
      {children}
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}
