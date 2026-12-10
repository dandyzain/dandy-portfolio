import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'dandy_portfolio_theme';
const ThemeContext = createContext(null);

function readInitialTheme() {
  if (typeof document === 'undefined') return 'light';
  // The inline script in index.html has already applied the class.
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function safeStore(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* storage unavailable (private mode) — theme still works for this visit */
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Follow system changes until the user picks a theme explicitly.
  useEffect(() => {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (stored) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // A pressed control passes its event: the new theme then opens as a circle from its centre.
  // Without a pointer origin (or without View Transitions, or under reduced motion) it switches at once.
  const toggleTheme = useCallback(
    (event) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      const apply = () => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        setTheme(next);
        safeStore(next);
      };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !reduce) {
        const root = document.documentElement.style;
        const rect = event?.currentTarget?.getBoundingClientRect?.();
        const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 32;
        const y = rect ? rect.top + rect.height / 2 : 32;
        // The radius that just covers the farthest corner from the origin.
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.setProperty('--vt-x', `${x}px`);
        root.setProperty('--vt-y', `${y}px`);
        root.setProperty('--vt-r', `${radius}px`);
        document.startViewTransition(apply);
      } else {
        apply();
      }
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
