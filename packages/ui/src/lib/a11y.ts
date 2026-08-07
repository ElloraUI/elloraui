import * as React from "react";

/**
 * Accessibility helpers shared by every primitive.
 *
 * Focus: text alternatives, hidden-but-readable content, live regions and
 * controlled-state contracts that keep components usable by assistive tech.
 */

/** Screen-reader-only positioning (alias of Tailwind's `sr-only`). */
export const visuallyHidden =
  "absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 -m-px [clip:rect(0,0,0,0)]";

/**
 * Build a deterministic id for a labelled control, preferring an explicit
 * `id` prop and falling back to React's hydration-safe id.
 */
export function useLabelId(id?: string, prefix = "ellora"): string {
  const generated = React.useId();

  return id ?? `${prefix}-${generated.replace(/[:]/g, "")}`;
}

/** True when the given value is one of the ARIA "off" states. */
export function isAriaDisabled(value: unknown): boolean {
  return value === true || value === "true" || value === "";
}

/**
 * Announce a message to screen readers through a polite live region.
 * Creates a hidden region on first use; reuses it afterwards.
 */
export function announce(message: string, polite = true): void {
  if (typeof document === "undefined") {
    return;
  }

  let region = document.getElementById("ellora-live-region");

  if (!region) {
    region = document.createElement("div");
    region.id = "ellora-live-region";
    region.className = visuallyHidden;
    region.setAttribute("aria-live", polite ? "polite" : "assertive");
    region.setAttribute("aria-relevant", "additions");
    document.body.appendChild(region);
  }

  region.textContent = "";
  // Defer so the empty insert is flushed before the message lands.
  window.setTimeout(() => {
    region!.textContent = message;
  }, 0);
}

/**
 * Controlled-state hook: allows a component to be used uncontrolled (internal
 * state) or controlled (caller owns `value`), the same contract the DOM uses
 * for inputs. Accepts `defaultValue` only when uncontrolled.
 */
export function useControllableState<T>(options: {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  name?: string;
}): [T, (value: T | ((prev: T) => T)) => void] {
  const { value, defaultValue, onChange, name } = options;

  const isControlled = value !== undefined;

  const [internalValue, setInternalValue] = React.useState<T | undefined>(
    defaultValue
  );

  const currentValue = (isControlled ? value : internalValue) as T;

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      if (typeof next === "function") {
        const updater = next as (prev: T) => T;
        if (!isControlled) {
          setInternalValue((prev) => updater((prev ?? defaultValue) as T));
        }
        onChange?.(updater(currentValue));
      } else {
        if (!isControlled) {
          setInternalValue(next);
        }

        onChange?.(next);
      }
    },
    [isControlled, onChange, currentValue, defaultValue]
  );

  if (value !== undefined && defaultValue !== undefined && name) {
    // Controlled + default simultaneously is almost always a bug.
    console.warn(
      `[ElloraUI] "${name}" received both \`value\` and \`defaultValue\`; ` +
        "defaultValue is ignored."
    );
  }

  return [currentValue, setValue];
}