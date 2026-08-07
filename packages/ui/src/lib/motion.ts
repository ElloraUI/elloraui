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
    slow: 350,
    slower: 600,
  },
  ease: {
    standard: [0.2, 0, 0, 1] as const,
    in: [0.4, 0, 1, 1] as const,
    out: [0, 0, 0.2, 1] as const,
    inOut: [0.4, 0, 0.2, 1] as const,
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

/**
 * React hook mirror of `prefersReducedMotion` — reactive to changes while
 * the user tweaks OS settings.
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = React.useState(
    prefersReducedMotion
  );

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onChange = () => setPrefersReduced(query.matches);

    onChange();
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
  }, []);

  return prefersReduced;
}

/** Drop-in safe duration: instant when the user prefers reduced motion. */
export function safeDuration(ms: number): number {
  return prefersReducedMotion() ? 0 : ms;
}