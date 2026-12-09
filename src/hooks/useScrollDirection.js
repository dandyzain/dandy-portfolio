import { useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';

/**
 * Direction of the page's last meaningful scroll: 'down' or 'up'. A movement
 * shorter than `threshold` px does not count, so the value does not flicker
 * on small jitters or momentum scrolling.
 */
export function useScrollDirection(threshold = 8) {
  const { scrollY } = useScroll();
  const [direction, setDirection] = useState('up');
  // Scroll position where the current run of movement began.
  const anchor = useRef(0);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const delta = y - anchor.current;
    if (Math.abs(delta) < threshold) return;
    anchor.current = y;
    const next = delta > 0 ? 'down' : 'up';
    setDirection((prev) => (prev === next ? prev : next));
  });

  return direction;
}
