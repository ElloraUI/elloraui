/**
 * Shared helpers for the canvas and CSS background components.
 *
 * Kept small and dependency-free so the CLI can bundle it alongside every
 * background item without adding npm packages.
 */

/** Clamp a numeric prop into a safe range, falling back when not finite. */
export function clamp(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}

export const TAU = Math.PI * 2;

/** Soft radial edge fade shared by the background canvases. */
export const BACKGROUND_EDGE_MASK =
  "radial-gradient(ellipse 86% 78% at 50% 46%, black 42%, transparent 100%)";

/** Soft radial scrim that keeps centered copy readable over motion. */
export const BACKGROUND_SAFE_SCRIM =
  "radial-gradient(ellipse 62% 58% at 50% 50%, color-mix(in srgb, var(--background) 66%, transparent) 0%, color-mix(in srgb, var(--background) 42%, transparent) 46%, transparent 78%)";

/**
 * Resolve any CSS colour — including `var(--token)`, `color-mix()` and
 * `light-dark()` — to the concrete value the browser will paint. The probe is
 * appended inside `node` so inherited variables and the active color-scheme
 * match the background's own context.
 */
export function resolveCssColor(node: HTMLElement, value: string): string {
  const input = value.trim() || "currentColor";

  if (typeof document === "undefined" || typeof getComputedStyle !== "function") {
    return input;
  }

  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;";
  probe.style.color = input;
  node.appendChild(probe);

  const computed = getComputedStyle(probe).color;
  probe.remove();

  return computed && computed !== "" ? computed : input;
}

/**
 * Re-run `onChange` whenever theme classes, custom properties, or the OS
 * colour scheme change — without remounting the component.
 */
export function watchTheme(node: HTMLElement, onChange: () => void): () => void {
  const targets: Array<HTMLElement | null> = [
    typeof document === "undefined" ? null : document.documentElement,
    node.parentElement,
    node,
  ];

  const observer =
    typeof MutationObserver === "undefined"
      ? null
      : new MutationObserver(onChange);

  for (const target of targets) {
    if (!target) continue;
    observer?.observe(target, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-color-scheme"],
    });
  }

  const schemeQuery =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  schemeQuery?.addEventListener?.("change", onChange);

  return () => {
    observer?.disconnect();
    schemeQuery?.removeEventListener?.("change", onChange);
  };
}

/** Whether the active device exposes a fine pointer for hover interaction. */
export function matchesFinePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(pointer: fine)").matches;
}

/** Observe fine-pointer changes (e.g. hybrid or detachable devices). */
export function watchFinePointer(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia("(pointer: fine)");
  query.addEventListener?.("change", onChange);

  return () => query.removeEventListener?.("change", onChange);
}
