/**
 * Spatial helpers shared by the 3D components.
 *
 * Everything here is SSR-safe: no window/document access during render, and
 * observers/listeners are always cleaned up on unmount.
 */

import * as React from "react";

/** Observe whether an element is near the viewport and the tab is visible. */
export function useInViewPause<T extends Element>(
  ref: React.RefObject<T | null>,
  options: { rootMargin?: string; threshold?: number } = {}
): boolean {
  const { rootMargin = "160px", threshold = 0.01 } = options;
  const [inView, setInView] = React.useState(false);
  const [pageVisible, setPageVisible] = React.useState(true);

  React.useEffect(() => {
    if (typeof document === "undefined") return;

    const syncVisibility = () => {
      setPageVisible(document.visibilityState !== "hidden");
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  React.useEffect(() => {
    const node = ref.current;

    if (typeof window === "undefined" || !node) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin, threshold }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return inView && pageVisible;
}

/**
 * Increments whenever the document theme changes (root class/style swap or
 * system color-scheme change). WebGL components read it to re-read tokens
 * and update uniforms without remounting.
 */
export function useThemeVersion(): number {
  const [version, setVersion] = React.useState(0);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const bump = () => setVersion((value) => value + 1);
    const root = document.documentElement;
    const observer = new MutationObserver(bump);

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    query.addEventListener?.("change", bump);

    return () => {
      observer.disconnect();
      query.removeEventListener?.("change", bump);
    };
  }, []);

  return version;
}

/** ResizeObserver-backed element size; updates on layout changes only. */
export function useElementSize<T extends HTMLElement>(
  ref: React.RefObject<T | null>
): { width: number; height: number } {
  const [size, setSize] = React.useState({ width: 0, height: 0 });

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const rect = node.getBoundingClientRect();
      setSize((current) => {
        const width = Math.round(rect.width);
        const height = Math.round(rect.height);
        if (current.width === width && current.height === height) return current;
        return { width, height };
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);

    return () => observer.disconnect();
  }, [ref]);

  return size;
}

/** Read a CSS custom property from the document root, with a safe fallback. */
export function readCssVariable(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}
