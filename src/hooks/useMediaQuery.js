import { useSyncExternalStore } from 'react';

/**
 * Live value of a media query. `serverValue` is what renders on the server and
 * during hydration, so prerendered markup matches the first client render.
 * Pass the value the layout falls back to without JavaScript.
 */
export function useMediaQuery(query, serverValue = false) {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', notify);
      return () => mql.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}
