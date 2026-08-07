import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge class names with `clsx`, then resolve Tailwind conflicts with
 * `twMerge`. This is the single entry point every primitive uses.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}