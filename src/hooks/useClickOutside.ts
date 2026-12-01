import { useEffect, useEffectEvent, type RefObject } from 'react';

// Calls onOutside when the user presses anywhere outside ref's element, while active is true.
// Uses pointerdown, so it fires before a click lands elsewhere; focus stays where the user pressed.
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onOutside: () => void,
) {
  const outside = useEffectEvent(onOutside);

  useEffect(() => {
    if (!active) return;
    function onPointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) outside();
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [active, ref]);
}
