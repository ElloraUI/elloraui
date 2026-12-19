"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import type { NavItem } from "./floating-navbar";

/** Visual states of the DynamicIslandNav. */
export type DynamicIslandState = "idle" | "expanded" | "action";

/** Imperative actions exposed on the DynamicIslandNav ref. */
export interface DynamicIslandNavHandle {
  /** Briefly show a status action pill, then return to the previous state. */
  notify: (message?: string) => void;
}

export interface DynamicIslandNavProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Destinations shown in the expanded state. */
  items: NavItem[];
  /** Current page URL. */
  activeHref?: string;
  /** Controlled state. */
  state?: DynamicIslandState;
  /** Initial state when uncontrolled. */
  defaultState?: DynamicIslandState;
  /** Called whenever the requested state changes. */
  onStateChange?: (state: DynamicIslandState) => void;
  /** Message shown by `notify()` when no override is passed. */
  notifyLabel?: string;
  /** How long the action state stays visible, in milliseconds. */
  notifyDuration?: number;
}

/**
 * DynamicIslandNav — a compact pill that morphs between the current section,
 * a full navigation row and a temporary notification with a progress ring.
 */
export const DynamicIslandNav = React.forwardRef<
  DynamicIslandNavHandle,
  DynamicIslandNavProps
>(function DynamicIslandNav(
  {
    className,
    items,
    activeHref,
    state,
    defaultState = "idle",
    onStateChange,
    notifyLabel = "Deploy finished",
    notifyDuration = 2200,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const [current, setCurrent] = useControllableState<DynamicIslandState>({
    value: state,
    defaultValue: defaultState,
    onChange: onStateChange,
    name: "DynamicIslandNav",
  });
  const [message, setMessage] = React.useState(notifyLabel);
  const islandRef = React.useRef<HTMLDivElement | null>(null);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const prevRectRef = React.useRef<DOMRect | null>(null);
  const prevStateRef = React.useRef<DynamicIslandState>(current);
  const actionTimer = React.useRef<number | null>(null);
  const stateRef = React.useRef(current);
  stateRef.current = current;

  const activeItem =
    items.find((item) => item.href === activeHref) ?? items[0] ?? null;

  const clearActionTimer = React.useCallback(() => {
    if (actionTimer.current !== null) {
      window.clearTimeout(actionTimer.current);
      actionTimer.current = null;
    }
  }, []);

  React.useImperativeHandle(
    ref,
    () => ({
      notify(nextMessage?: string) {
        if (nextMessage) setMessage(nextMessage);
        if (stateRef.current !== "action") {
          prevRectRef.current = islandRef.current?.getBoundingClientRect() ?? null;
        }
        setCurrent("action");
        clearActionTimer();
        actionTimer.current = window.setTimeout(() => {
          setCurrent(
            stateRef.current === "action" ? defaultState : stateRef.current
          );
          actionTimer.current = null;
        }, notifyDuration);
      },
    }),
    [clearActionTimer, defaultState, notifyDuration, setCurrent]
  );

  React.useEffect(() => clearActionTimer, [clearActionTimer]);

  // Move focus with the state change so keyboard users never lose their place.
  React.useEffect(() => {
    const previous = prevStateRef.current;
    prevStateRef.current = current;
    if (current === "expanded" && previous !== "expanded") {
      const first = navRef.current?.querySelector<HTMLElement>("a, button");
      first?.focus({ preventScroll: true });
    } else if (current === "idle" && previous === "expanded") {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [current]);

  // ResizeObserver keeps the natural target size in sync; FLIP eases the
  // container from its previous box to the new one using transforms only.
  React.useEffect(() => {
    const island = islandRef.current;
    const inner = innerRef.current;
    if (!island || !inner || reduced) return;

    let firstObservation = true;
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (firstObservation) {
              firstObservation = false;
              prevRectRef.current = island.getBoundingClientRect();
              return;
            }
            const next = island.getBoundingClientRect();
            const prev = prevRectRef.current;
            prevRectRef.current = next;
            if (!prev || prev.width <= 0 || next.width <= 0) return;
            if (Math.abs(prev.width - next.width) < 0.5) return;

            island.animate(
              [
                {
                  transform: `scaleX(${(prev.width / next.width).toFixed(4)})`,
                },
                { transform: "scaleX(1)" },
              ],
              {
                duration: 320,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              }
            );
          })
        : null;
    observer?.observe(island);
    return () => observer?.disconnect();
  }, [reduced]);

  const changeState = (next: DynamicIslandState) => {
    if (current === next) return;
    prevRectRef.current = islandRef.current?.getBoundingClientRect() ?? null;
    setCurrent(next);
  };

  return (
    <div className="pointer-events-none flex w-full justify-center">
      <div
        ref={islandRef}
        className={cn(
          "pointer-events-auto origin-top-left overflow-hidden rounded-full border border-line bg-surface shadow-lg",
          "transition-[background-color,border-color,box-shadow] duration-base ease-out motion-reduce:transition-none",
          current === "action" && "border-foreground/20",
          className
        )}
        {...props}
      >
        <div ref={innerRef} className="relative grid place-items-center">
          {current === "idle" && activeItem ? (
            <button
              ref={triggerRef}
              type="button"
              onClick={() => changeState("expanded")}
              aria-expanded={false}
              aria-label={`Open navigation. Current section: ${activeItem.label}`}
              className={cn(
                "inline-flex h-10 items-center gap-2 px-4 text-sm font-medium text-foreground",
                focusRing,
                !reduced &&
                  "animate-[island-in_320ms_var(--ease-spring-soft)_both]"
              )}
            >
              {activeItem.icon ? (
                <activeItem.icon className="size-3.5 text-muted" aria-hidden="true" />
              ) : null}
              <span>{activeItem.label}</span>
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            </button>
          ) : null}

          {current === "idle" && !activeItem ? (
            <span className="inline-flex h-10 items-center px-4 text-sm font-medium text-muted">
              Navigation
            </span>
          ) : null}

          {current === "expanded" ? (
            <nav
              ref={navRef}
              aria-label="Primary"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  changeState("idle");
                }
              }}
              className={cn(
                "flex items-center gap-0.5 p-1",
                !reduced &&
                  "animate-[island-in_320ms_var(--ease-spring-soft)_both]"
              )}
            >
              {items.map((item) => {
                const Icon = item.icon;
                const active = item.href === activeHref;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => changeState("idle")}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-fast",
                      active
                        ? "bg-soft text-foreground"
                        : "text-muted hover:bg-soft/70 hover:text-foreground",
                      focusRing
                    )}
                  >
                    {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
                    {item.label}
                  </a>
                );
              })}
              <button
                type="button"
                aria-label="Collapse navigation"
                onClick={() => changeState("idle")}
                className={cn(
                  "ml-0.5 inline-flex size-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-soft hover:text-foreground",
                  focusRing
                )}
              >
                <Check className="size-3.5" aria-hidden="true" />
              </button>
            </nav>
          ) : null}

          {current === "action" ? (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "inline-flex h-10 items-center gap-2.5 px-4 text-sm font-medium text-foreground",
                !reduced &&
                  "animate-[island-in_320ms_var(--ease-spring-soft)_both]"
              )}
            >
              <span className="relative inline-flex size-4 items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 size-4 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.14"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset="0"
                    className="animate-[island-progress_var(--island-duration,2200ms)_linear_forwards]"
                    style={{
                      ["--island-duration" as string]: `${notifyDuration}ms`,
                    }}
                  />
                </svg>
              </span>
              <span className="max-w-[220px] truncate">{message}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});
