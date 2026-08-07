/**
 * Variant system — thin, typed layer over `class-variance-authority`.
 *
 * Every styleable primitive exports a `*Variants` record so consumers can
 * reference the class set directly (e.g. in a registry, or for `asChild`
 * rendering), plus the component itself which accepts the matching props.
 */

export { cva, type VariantProps } from "class-variance-authority";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge pre-composed variant class strings, last one wins on conflicts. */
export function mergeVariantClasses(
  ...classNames: Array<string | undefined | null>
): string {
  return twMerge(clsx(classNames));
}

/**
 * Boolean-less variant guard used by a11y helpers — collapses "true"/"false"
 * props into a class only when the flag is set.
 */
export function when(condition: unknown, className: string): string {
  return condition ? className : "";
}