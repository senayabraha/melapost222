import { useState, useEffect, useRef } from 'react';

/**
 * Returns navVisible: boolean
 * navVisible = true when user is near top OR scrolling up.
 * navVisible = false when scrolling down (past threshold from top).
 */
export default function useScrollDirection(threshold = 8) {
  const [navVisible, setNavVisible] = useState(true);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;

      // Always show when near top
      if (y < 60) {
        setNavVisible(true);
        lastY.current = y;
        return;
      }

      const delta = y - lastY.current;
      if (Math.abs(delta) < threshold) return;

      setNavVisible(delta < 0); // up = show, down = hide
      lastY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return navVisible;
}