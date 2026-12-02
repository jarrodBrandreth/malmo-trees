import {
  useEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { IconButton } from '#src/components/icon-button/IconButton.tsx';
import { CloseIcon } from '#src/components/ui-icons/index.ts';
import { useClickOutside } from '#src/hooks/useClickOutside.ts';
import styles from './toolbar-menu.module.css';

type ToolbarMenuProps = Omit<ComponentProps<'div'>, 'onKeyDown'> & {
  // The panel's id, for the button's aria-controls
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: ReactNode;
  openLabel: string;
  closeLabel: string;
  // Adds a close button in the panel's top-right corner, and puts focus on it when the panel opens.
  closeButton?: boolean;
};

// A toolbar button and the panel it opens, which slides in from the right edge.
// The button, Esc, or a press anywhere outside closes it. Give the panel an aria-label or aria-labelledby.
export function ToolbarMenu({
  open,
  onOpenChange,
  icon,
  openLabel,
  closeLabel,
  closeButton = false,
  className,
  children,
  ...panelProps
}: ToolbarMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useClickOutside(rootRef, open, () => onOpenChange(false));

  // Focus goes to the close button, so a keyboard user can leave straight away or tab on.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  const close = () => {
    onOpenChange(false);
    buttonRef.current?.focus();
  };

  // Esc only while focus is in here, so it doesn't also close a tree panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) close();
  };

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={onKeyDown}>
      <IconButton
        ref={buttonRef}
        floating
        aria-label={open ? closeLabel : openLabel}
        aria-expanded={open}
        aria-controls={panelProps.id}
        onClick={() => onOpenChange(!open)}
      >
        {icon}
      </IconButton>
      <div
        role="group"
        className={className ? `${styles.panel} ${className}` : styles.panel}
        data-open={open}
        // Closed: off screen, and out of the tab order and accessibility tree.
        inert={!open}
        {...panelProps}
      >
        {closeButton && (
          <IconButton
            ref={closeRef}
            className={styles.close}
            aria-label={closeLabel}
            onClick={close}
          >
            <CloseIcon />
          </IconButton>
        )}
        {children}
      </div>
    </div>
  );
}
