"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Streamed catalog markup can arrive after the browser's own initial hash
 * jump, leaving /components#button and /components#category-* at the top of
 * the page. Retry until the target exists, then scroll it into view.
 */
export function CatalogHashScroller() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/components") return;

    let frame = 0;
    let attempts = 0;
    let cancelled = false;

    const scrollToHash = (behavior: ScrollBehavior) => {
      if (cancelled) return;

      const rawHash = window.location.hash.slice(1);
      if (!rawHash) return;

      let id = rawHash;
      try {
        id = decodeURIComponent(rawHash);
      } catch {
        id = rawHash;
      }

      const target = document.getElementById(id);
      if (!target) {
        if (attempts < 60) {
          attempts += 1;
          frame = window.requestAnimationFrame(() =>
            scrollToHash(behavior),
          );
        }
        return;
      }

      const hiddenTarget = target.closest<HTMLElement>("[hidden]");
      if (hiddenTarget) {
        const category = hiddenTarget.closest<HTMLElement>(
          "[data-catalog-category]",
        );
        const toggle = category?.querySelector<HTMLButtonElement>(
          "[data-catalog-viewall]",
        );
        if (toggle && toggle.getAttribute("aria-expanded") === "false") {
          toggle.click();
        }
      }

      // Initial deep links should jump immediately: the sidebar's mount
      // animation measures keyframes with window.scrollTo, which would
      // interrupt a smooth scroll mid-flight.
      target.scrollIntoView({ block: "start", behavior });
      attempts = 0;

      if (behavior === "instant") {
        const landedY = window.scrollY;
        const hashAtScroll = window.location.hash;
        void document.fonts?.ready.then(() => {
          if (cancelled) return;
          if (window.location.hash !== hashAtScroll) return;
          if (Math.abs(window.scrollY - landedY) > 1) return;
          target.scrollIntoView({ block: "start", behavior: "instant" });
        });
      }
    };

    const restart = () => {
      attempts = 0;
      if (frame) window.cancelAnimationFrame(frame);
      scrollToHash("smooth");
    };

    scrollToHash("instant");
    window.addEventListener("hashchange", restart);
    window.addEventListener("popstate", restart);

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restart);
      window.removeEventListener("popstate", restart);
    };
  }, [pathname]);

  return null;
}
