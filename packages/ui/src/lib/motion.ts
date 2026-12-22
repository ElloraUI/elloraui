import * as React from "react";

/**
 * Animation helpers — token-consistent durations/easings plus a
 * `prefers-reduced-motion` hook so animations never fight user settings.
 *
 * The CSS side of these values lives in `styles/animations.css`.
 */

/** Mirrors the CSS motion tokens (see `styles/tokens.css`). */
export const motion = {
  duration: {
    fast: 120,
    base: 200,
    slow: 320,
    slower: 480,
  },
  ease: {
    standard: [0.2, 0, 0, 1] as const,
    in: [0.4, 0, 1, 1] as const,
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.65, 0, 0.35, 1] as const,
   /** Soft spring approximation used by interactive pointer feedback. */
    springSoft: [0.34, 1.18, 0.64, 1] as const,
  },
} as const;

const reducedMotionQuery =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

/** True when the user prefers reduced motion. SSR-safe (defaults false). */
export function prefersReducedMotion(): boolean {
  return reducedMotionQuery?.matches ?? false;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * React hook mirror of `prefersReducedMotion` — reactive to changes while
 * the user tweaks OS settings. Hydration-safe: the server and first client
 * render agree on `false`, then the real preference applies.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

/** Drop-in safe duration: instant when the user prefers reduced motion. */
export function safeDuration(ms: number): number {
  return prefersReducedMotion() ? 0 : ms;
}

/**
 * Subscribe to any CSS media query. Hydration-safe: the server and the first
 * client render return `serverFallback`, then the live match applies.
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return () => {};
      }

      const list = window.matchMedia(query);
      list.addEventListener?.("change", onChange);
      return () => list.removeEventListener?.("change", onChange);
    },
    [query]
  );

  const getSnapshot = React.useCallback(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return serverFallback;
    }

    return window.matchMedia(query).matches;
  }, [query, serverFallback]);

  const getServerSnapshot = React.useCallback(
    () => serverFallback,
    [serverFallback]
  );

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True on phones and tablets whose primary pointer has no hover. */
export function useCoarsePointer(): boolean {
  return useMediaQuery("(hover: none), (pointer: coarse)");
}