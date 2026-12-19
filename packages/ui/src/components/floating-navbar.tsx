"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** A single destination in a navigation bar. */
export interface NavItem {
  /** Link text shown in the bar and compact menu. */
  label: string;
  /** Destination URL. */
  href: string;
  /** Optional leading icon. */
  icon?: LucideIcon;
}

export interface FloatingNavbarProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Navigation destinations. */
  items: NavItem[];
  /** URL of the current page; gets `aria-current="page"`. */
  activeHref?: string;
  /** Brand mark rendered at the start of the bar. */
  logo?: React.ReactNode;
  /** Trailing actions rendered at the end of the bar. */
  actions?: React.ReactNode;
  /** Hide when scrolling down and reveal on the next upward scroll. */
  hideOnScroll?: boolean;
  /** Distance from the top of the viewport in pixels. */
  offset?: number;
}

/**
 * FloatingNavbar — a centered floating pill with a measured sliding
 * indicator, scroll-aware reveal and a compact mobile menu.
 */
export const FloatingNavbar = React.forwardRef<
  HTMLElement,
  FloatingNavbarProps
>(function FloatingNavbar(
  {
    className,
    items,
    activeHref,
    logo,
    actions,
    hideOnScroll = true,
    offset = 16,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const mobileMenuId = `${useLabelId()}-mobile-menu`;
  const shellRef = React.useRef<HTMLElement | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
  const linkRefs = React.useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const mobileOpenRef = React.useRef(mobileOpen);
  mobileOpenRef.current = mobileOpen;

  const setNavRef = React.useCallback(
    (node: HTMLElement | null) => {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
    },
    [ref]
  );

  // Measure the active item and slide/scale the shared indicator.
  React.useLayoutEffect(() => {
    const track = trackRef.current;
    const indicator = indicatorRef.current;

    const measure = () => {
      if (!track || !indicator) return;
      const trackRect = track.getBoundingClientRect();
      const link = activeHref ? linkRefs.current.get(activeHref) : undefined;
      const linkRect = link?.getBoundingClientRect();
      if (!linkRect || trackRect.width <= 0 || linkRect.width <= 0) {
        indicator.style.opacity = "0";
        return;
      }

      const x = linkRect.left - trackRect.left;
      const scale = linkRect.width / trackRect.width;
      indicator.style.opacity = "1";
      indicator.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scaleX(${scale.toFixed(4)})`;
    };

    measure();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    if (track) observer?.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeHref, items]);

  // Passive, rAF-throttled scroll hiding — writes transforms to the DOM only.
  React.useEffect(() => {
    const shell = shellRef.current;
    if (!shell || !hideOnScroll) return;

    let lastY = window.scrollY;
    let ticking = false;
    let frame = 0;
    let hidden = false;
    let accumulated = 0;

    const apply = (nextHidden: boolean) => {
      if (hidden === nextHidden) return;
      hidden = nextHidden;
      if (!reduced) {
        shell.style.transform = hidden
          ? "translate3d(0, -130%, 0)"
          : "translate3d(0, 0, 0)";
      }
      shell.style.opacity = hidden ? "0" : "1";
    };

    const update = () => {
      ticking = false;
      if (mobileOpenRef.current) {
        accumulated = 0;
        return;
      }
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      accumulated = accumulated * 0.72 + delta;
      if (y < 96) {
        apply(false);
      } else if (accumulated > 8) {
        apply(true);
      } else if (accumulated < -8) {
        apply(false);
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [hideOnScroll, reduced]);

  // Close the compact menu on Escape or outside pointer press.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [mobileOpen]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-sticky flex justify-center px-4"
      style={{ top: offset }}
    >
      <div
        ref={(node) => {
          shellRef.current = node;
          rootRef.current = node;
        }}
        className={cn(
          "pointer-events-auto relative w-full max-w-3xl transition-[transform,opacity] duration-slow ease-out motion-reduce:transition-none",
          className
        )}
      >
        <nav
          ref={setNavRef}
          aria-label="Primary"
          className="flex items-center gap-2 rounded-full border border-line bg-surface/90 p-1.5 pl-3 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.28)] backdrop-blur-xl"
          {...props}
        >
          {logo ? (
            <div className="mr-1 flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
              {logo}
            </div>
          ) : null}

          <div
            ref={trackRef}
            className="relative hidden min-w-0 flex-1 items-center gap-0.5 md:flex"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1/2 h-8 w-full -translate-y-1/2 origin-left rounded-full bg-soft transition-transform duration-slow ease-spring-soft motion-reduce:transition-none"
              style={{ opacity: 0 }}
            />
            {items.map((item) => {
              const Icon = item.icon;
              const active = item.href === activeHref;
              return (
                <a
                  key={item.href}
                  ref={(node) => {
                    if (node) linkRefs.current.set(item.href, node);
                    else linkRefs.current.delete(item.href);
                  }}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative z-[1] inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors duration-fast",
                    active
                      ? "text-foreground"
                      : "text-muted hover:text-foreground",
                    focusRing
                  )}
                >
                  {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
                  {item.label}
                </a>
              );
            })}
          </div>

          <div className="ml-auto hidden items-center gap-1.5 md:flex">
            {actions}
          </div>

          <button
            type="button"
            className={cn(
              "ml-auto inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-soft hover:text-foreground md:hidden",
              focusRing
            )}
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </nav>

        <div
          id={mobileMenuId}
          hidden={!mobileOpen}
          className={cn(
            "absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-lg md:hidden",
            mobileOpen &&
              "origin-top animate-[scale-in_var(--duration-base)_var(--ease-out)_both]"
          )}
        >
          <div className="flex flex-col">
            {items.map((item) => {
              const Icon = item.icon;
              const active = item.href === activeHref;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-soft text-foreground"
                      : "text-muted hover:bg-soft/60 hover:text-foreground",
                    focusRing
                  )}
                >
                  {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
                  {item.label}
                </a>
              );
            })}
          </div>
          {actions ? (
            <div className="mt-2 flex items-center gap-2 border-t border-line px-1 pt-2">
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});
