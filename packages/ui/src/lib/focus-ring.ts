/**
 * Focus ring — one accessible focus treatment for every interactive element.
 * Uses the monochrome `--foreground` so it stays visible in both modes.
 *
 * Prefer these constants over ad-hoc focus classes so keyboard users get a
 * consistent, high-contrast indicator across the whole system.
 */

/** Base focus ring for interactive elements on any surface. */
export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Focus ring that sits inside the element (cards, rows, list items). */
export const focusRingInset =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-foreground";