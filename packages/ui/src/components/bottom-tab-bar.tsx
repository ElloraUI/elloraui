"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** One destination in a BottomTabBar. */
export interface BottomTabItem {
  /** Stable unique id. */
  id: string;
  /** Icon shown above/inside the active pill. */
  icon: LucideIcon;
  /** Visible label; expands only on the active item. */
  label: string;
  /** Optional URL. When set the item renders as a link. */
  href?: string;
  /** Small notification dot, or a numeric count badge. */
  badge?: number | boolean;
}

export interface BottomTabBarProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "children"> {
  /** Destinations, typically 3–5 items. */
  items: BottomTabItem[];
  /** Controlled active item id. */
  value?: string;
  /** Initial active item id when uncontrolled. */
  defaultValue?: string;
  /** Called when the active item changes. */
  onValueChange?: (value: string) => void;
  /** Accessible name for the navigation landmark. */
  label?: string;
}

/**
 * BottomTabBar — mobile bottom navigation with a gliding pill indicator,
 * grid-column label expansion, badge dots and safe-area inset padding.
 */
export const BottomTabBar = React.forwardRef<HTMLElement, BottomTabBarProps>(
  function BottomTabBar(
    {
      className,
      items,
      value,
      defaultValue,
      onValueChange,
      label = "Bottom navigation",
      onKeyDown: onKeyDownProp,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const [current, setCurrent] = useControllableState<string>({
      value,
      defaultValue: defaultValue ?? items[0]?.id ?? "",
      onChange: onValueChange,
      name: "BottomTabBar",
    });
    const tabBarRef = React.useRef<HTMLElement | null>(null);
    const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
    const itemRefs = React.useRef<Map<string, HTMLElement>>(new Map());
    const iconRefs = React.useRef<Map<string, HTMLSpanElement>>(new Map());

    const setTabBarRef = React.useCallback(
      (node: HTMLElement | null) => {
        tabBarRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
      },
      [ref]
    );

    React.useLayoutEffect(() => {
      const bar = tabBarRef.current;
      const indicator = indicatorRef.current;
      let frame = 0;

      const measure = () => {
        if (!bar || !indicator) return;
        const barRect = bar.getBoundingClientRect();
        const icon = iconRefs.current.get(current);
        const iconRect = icon?.getBoundingClientRect();
        if (!iconRect || barRect.width <= 0) {
          indicator.style.opacity = "0";
          return;
        }
        const x = iconRect.left - barRect.left;
        const scale = iconRect.width / barRect.width;
        indicator.style.opacity = "1";
        indicator.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scaleX(${scale.toFixed(4)})`;
      };

      // Wait a frame so expanding grid columns settle before measuring.
      frame = window.requestAnimationFrame(measure);
      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(measure)
          : null;
      if (bar) observer?.observe(bar);
      window.addEventListener("resize", measure);
      return () => {
        if (frame) window.cancelAnimationFrame(frame);
        observer?.disconnect();
        window.removeEventListener("resize", measure);
      };
    }, [current, items]);

    const orderedIds = React.useMemo(() => items.map((item) => item.id), [items]);

    const move = (direction: 1 | -1) => {
      const index = orderedIds.indexOf(current);
      const nextIndex =
        (Math.max(index, 0) + direction + orderedIds.length) % orderedIds.length;
      const nextId = orderedIds[nextIndex];
      if (!nextId) return;
      setCurrent(nextId);
      itemRefs.current.get(nextId)?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDownProp?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        const first = orderedIds[0];
        if (first) {
          setCurrent(first);
          itemRefs.current.get(first)?.focus();
        }
      } else if (event.key === "End") {
        event.preventDefault();
        const last = orderedIds[orderedIds.length - 1];
        if (last) {
          setCurrent(last);
          itemRefs.current.get(last)?.focus();
        }
      }
    };

    return (
      <nav
        ref={setTabBarRef}
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "fixed inset-x-0 bottom-0 z-sticky mx-auto w-full max-w-md border-t border-line bg-surface/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_-20px_rgb(0_0_0/0.35)] backdrop-blur-xl",
          className
        )}
        {...props}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-0 top-2 h-8 w-full origin-left rounded-full bg-soft",
            !reduced &&
              "transition-transform duration-slow ease-spring-soft will-change-transform"
          )}
          style={{ opacity: 0 }}
        />
        <ul className="relative flex items-center justify-around gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === current;
            const commonClass = cn(
              "relative z-[1] flex min-h-12 min-w-0 flex-1 select-none items-center justify-center gap-0 rounded-lg text-muted transition-colors duration-fast",
              active ? "text-foreground" : "hover:text-foreground",
              focusRing
            );
            const content = (
              <>
                <span
                  ref={(node) => {
                    if (node) iconRefs.current.set(item.id, node);
                    else iconRefs.current.delete(item.id);
                  }}
                  className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
                >
                  <Icon className="size-[18px]" aria-hidden="true" strokeWidth={1.8} />
                  {item.badge ? (
                    typeof item.badge === "number" ? (
                      <span
                        aria-label={`${item.badge} unread`}
                        className="absolute -right-1 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-semibold leading-4 text-background"
                      >
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    ) : (
                      <span
                        aria-label="New"
                        className="absolute right-0 top-0 size-2 rounded-full bg-foreground ring-2 ring-surface"
                      />
                    )
                  ) : null}
                </span>
                <span
                  className={cn(
                    "grid overflow-hidden transition-[grid-template-columns,opacity] duration-slow ease-spring-soft motion-reduce:transition-none",
                    active
                      ? "grid-cols-[1fr] opacity-100"
                      : "grid-cols-[0fr] opacity-0"
                  )}
                >
                  <span className="min-w-0 overflow-hidden">
                    <span
                      className={cn(
                        "inline-block pl-1 pr-2 text-xs font-medium transition-transform duration-slow ease-spring-soft motion-reduce:transition-none",
                        active ? "translate-x-0" : "-translate-x-2"
                      )}
                    >
                      {item.label}
                    </span>
                  </span>
                </span>
              </>
            );

            const bindItem = (node: HTMLElement | null) => {
              if (node) itemRefs.current.set(item.id, node);
              else itemRefs.current.delete(item.id);
            };

            return (
              <li key={item.id} className="flex min-w-0 flex-1 justify-center">
                {item.href ? (
                  <a
                    ref={bindItem}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setCurrent(item.id)}
                    className={commonClass}
                  >
                    {content}
                  </a>
                ) : (
                  <button
                    ref={bindItem}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setCurrent(item.id)}
                    className={commonClass}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }
);
