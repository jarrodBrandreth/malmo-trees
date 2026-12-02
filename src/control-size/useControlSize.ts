import { useState } from 'react';
import {
  applyControlSize,
  savedControlSize,
  saveControlSize,
  type ControlSize,
} from './control-size.ts';

// The button size and a way to change it: `const { size, setSize } = useControlSize()`
// No provider: only the settings use it. index.html has already applied the saved size.
export function useControlSize() {
  const [size, setSizeState] = useState<ControlSize>(savedControlSize);

  const setSize = (next: ControlSize) => {
    saveControlSize(next);
    applyControlSize(next);
    setSizeState(next);
  };

  return { size, setSize };
}
