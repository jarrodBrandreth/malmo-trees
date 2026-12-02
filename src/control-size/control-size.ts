// The size of every button over the map: the user's saved choice, else md.
// index.html applies the saved size inline before the page paints. Keep them in sync.

export const controlSizes = ['sm', 'md', 'lg'] as const;
export type ControlSize = (typeof controlSizes)[number];

const storageKey = 'control-size';
const defaultSize: ControlSize = 'md';

const isControlSize = (value: unknown): value is ControlSize =>
  controlSizes.includes(value as ControlSize);

// Storage can be blocked (private mode, settings), so errors count as no choice.
export function savedControlSize(): ControlSize {
  try {
    const value = localStorage.getItem(storageKey);
    return isControlSize(value) ? value : defaultSize;
  } catch {
    return defaultSize;
  }
}

export function saveControlSize(size: ControlSize) {
  try {
    localStorage.setItem(storageKey, size);
  } catch {
    // Not saved: the next visit uses the default size again.
  }
}

// CSS in index.css picks --control-size from this attribute.
export function applyControlSize(size: ControlSize) {
  document.documentElement.dataset.controlSize = size;
}
