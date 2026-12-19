"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** One heading entry in the table of contents. */
export interface TocHeading {
  /** DOM id of the heading element on the page. */
  id: string;
  /** Visible heading text. */
  label: string;
  /** Heading level; level 3 is indented as a nested entry. */
  level?: 2 | 3;
}

export interface TocScrollSpyProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Headings to observe, in document order. */
  headings: TocHeading[];
  /** Small label shown above the list. */
  title?: string;
  /** Offset from the top of the viewport in pixels for scroll-spy and clicks. */
  offset?: number;
}


/** Find the nearest scrollable ancestor, if the outline lives in a pane. */
function findScrollRoot(start: HTMLElement | null): HTMLElement | null {
  let parent = start?.parentElement ?? null;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (
      /(auto|scroll|overlay)/.test(style.overflowY) &&
      parent.scrollHeight > parent.clientHeight + 1
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

/**
 * TocScrollSpy — an "On this page" outline with IntersectionObserver
 * scroll-spy, a vertical indicator that follows the active heading, and a
 * reading progress fill along the rail.
 */
export const TocScrollSpy = React.forwardRef<HTMLElement, TocScrollSpyProps>(
  function TocScrollSpy(
    {
      className,
      headings,
      title = "On this page",
      offset = 96,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const rootRef = React.useRef<HTMLElement | null>(null);
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const itemRefs = React.useRef<Array<HTMLLIElement | null>>([]);
    const markerRef = React.useRef<HTMLSpanElement | null>(null);
    const progressRef = React.useRef<HTMLSpanElement | null>(null);
    const [activeIndex, setActiveIndex] = React.useState(0);

    const setRootRef = React.useCallback(
      (node: HTMLElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
      },
      [ref]
    );

    // Observe heading visibility and choose the top-most visible heading.
    // The root is the nearest scroll pane when nested, otherwise the viewport.
    React.useEffect(() => {
      if (headings.length === 0) return;
      const elements = headings
        .map((heading) => document.getElementById(heading.id))
        .filter((node): node is HTMLElement => Boolean(node));
      if (elements.length === 0) return;

      const scrollRoot = findScrollRoot(rootRef.current);
      const viewportHeight = scrollRoot?.clientHeight ?? window.innerHeight;
      const rootTop = scrollRoot?.getBoundingClientRect().top ?? 0;

      for (const element of elements) {
        element.style.scrollMarginTop = `${offset}px`;
      }

      const visible = new Set<string>();
      const pickActive = () => {
        const first = headings.find((heading) => visible.has(heading.id));
        if (first) {
          const index = headings.findIndex((heading) => heading.id === first.id);
          if (index >= 0) setActiveIndex(index);
        }
      };

      if (typeof IntersectionObserver === "undefined") {
        const onScroll = () => {
          visible.clear();
          const threshold = rootTop + viewportHeight * 0.34;
          for (const element of elements) {
            if (element.getBoundingClientRect().top <= threshold) {
              visible.add(element.id);
            }
          }
          pickActive();
        };
        const target: HTMLElement | Window = scrollRoot ?? window;
        target.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => target.removeEventListener("scroll", onScroll);
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id;
            if (entry.isIntersecting) visible.add(id);
            else visible.delete(id);
          }
          pickActive();
        },
        {
          root: scrollRoot,
          rootMargin: `-${offset}px 0px -62% 0px`,
          threshold: 0,
        }
      );
      elements.forEach((element) => observer.observe(element));

      return () => {
        observer.disconnect();
        for (const element of elements) element.style.removeProperty("scroll-margin-top");
      };
    }, [headings, offset]);

    // Move the active marker smoothly when the active item changes.
    React.useLayoutEffect(() => {
      const track = trackRef.current;
      const marker = markerRef.current;
      if (!track || !marker) return;

      const measure = () => {
        const trackHeight = track.getBoundingClientRect().height;
        const item = itemRefs.current[activeIndex];
        if (!item || trackHeight <= 0) return;
        const itemHeight = item.getBoundingClientRect().height;
        const top = item.offsetTop;
        const scale = itemHeight / trackHeight;
        marker.style.opacity = "1";
        marker.style.transform = `translate3d(0, ${top.toFixed(2)}px, 0) scaleY(${scale.toFixed(4)})`;
      };

      measure();
      window.addEventListener("resize", measure);
      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(measure)
          : null;
      if (track) observer?.observe(track);
      return () => {
        window.removeEventListener("resize", measure);
        observer?.disconnect();
      };
    }, [activeIndex, headings]);

    // Reading progress along the rail, throttled to one rAF per scroll burst.
    React.useEffect(() => {
      const progress = progressRef.current;
      if (!progress) return;
      const scrollRoot = findScrollRoot(rootRef.current);
      const scrollTarget: HTMLElement | Window = scrollRoot ?? window;
      let frame = 0;
      let ticking = false;

      const update = () => {
        ticking = false;
        const max = scrollRoot
          ? scrollRoot.scrollHeight - scrollRoot.clientHeight
          : document.documentElement.scrollHeight - window.innerHeight;
        const position = scrollRoot ? scrollRoot.scrollTop : window.scrollY;
        const ratio = max > 0 ? Math.min(Math.max(position / max, 0), 1) : 0;
        progress.style.transform = `scaleY(${Math.max(ratio, 0.02).toFixed(4)})`;
      };

      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        frame = window.requestAnimationFrame(update);
      };

      update();
      scrollTarget.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        scrollTarget.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        window.cancelAnimationFrame(frame);
      };
    }, [headings.length]);

    const goTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string, index: number) => {
      event.preventDefault();
      const target = document.getElementById(id);
      setActiveIndex(index);
      if (!target) return;
      target.style.scrollMarginTop = `${offset}px`;
      target.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    };

    return (
      <nav
        ref={setRootRef}
        aria-label="Table of contents"
        className={cn("w-full max-w-xs text-sm", className)}
        {...props}
      >
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          {title}
        </p>
        <div ref={trackRef} className="relative">
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 h-full w-px bg-line"
          />
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute left-0 top-0 h-full w-px origin-top bg-foreground/25 transition-transform duration-base ease-out motion-reduce:transition-none"
            style={{ transform: "scaleY(0.02)" }}
          />
          <span
            ref={markerRef}
            aria-hidden="true"
            className={cn(
              "absolute left-0 top-0 h-full w-px origin-top bg-foreground",
              !reduced &&
                "transition-transform duration-slow ease-spring-soft motion-reduce:transition-none"
            )}
            style={{ opacity: 0 }}
          />
          <ol className="pl-4">
            {headings.map((heading, index) => {
              const active = index === activeIndex;
              return (
                <li
                  key={heading.id}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                >
                  <a
                    href={`#${heading.id}`}
                    aria-current={active ? "location" : undefined}
                    onClick={(event) => goTo(event, heading.id, index)}
                    className={cn(
                      "block rounded-r-md py-1.5 pl-1 pr-2 text-[13px] leading-5 transition-colors duration-fast",
                      heading.level === 3 && "pl-4 text-[12px]",
                      active
                        ? "font-medium text-foreground"
                        : "text-muted hover:text-foreground",
                      focusRingInset
                    )}
                  >
                    {heading.label}
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    );
  }
);
