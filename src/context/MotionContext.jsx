import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'dandy_portfolio_motion';
const MotionContext = createContext(null);

function readInitial() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'paused';
  } catch {
    return true;
  }
}

/**
 * Ambient motion is the small set of loops that run without interaction: the
 * hero's signal pulse, its status dot, and the headline decode. Readers can
 * pause them from the footer; the choice is remembered on this device.
 *
 * The current state is mirrored to `<html data-ambient="on|paused">`, which
 * the CSS loops read, and the inline script in index.html sets it before the
 * first paint so a paused reader never sees a flash of motion.
 * Reduced-motion users never get these loops, whatever this says.
 */
export function MotionProvider({ children }) {
  const [ambient, setAmbient] = useState(readInitial);

  useEffect(() => {
    const value = ambient ? 'on' : 'paused';
    document.documentElement.dataset.ambient = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Private mode or storage disabled: the choice simply lasts for this visit.
    }
  }, [ambient]);

  const toggleAmbient = useCallback(() => setAmbient((on) => !on), []);
  const value = useMemo(() => ({ ambient, toggleAmbient }), [ambient, toggleAmbient]);

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useAmbientMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error('useAmbientMotion must be used inside <MotionProvider>');
  return ctx;
}
