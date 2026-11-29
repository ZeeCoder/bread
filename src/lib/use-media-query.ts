import { useCallback, useSyncExternalStore } from "react";

/** Whether `query` matches, kept up to date as it changes. */
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};

/**
 * A mouse or trackpad as the main pointer: a desktop or laptop, at any window size (decision 022).
 * Phones and tablets, and browser dev tools emulating one, have a coarse pointer.
 */
export const DESKTOP_QUERY = "(hover: hover) and (pointer: fine)";
