import { useCallback, useSyncExternalStore } from "react";

/** Whether a media query matches, re-rendering when it changes. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const PHONE = "(max-width: 759px)";
export const CONSOLE_QUERY = "(min-width: 1100px) and (min-height: 700px)";
