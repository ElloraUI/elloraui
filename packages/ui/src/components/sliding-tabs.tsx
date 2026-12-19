"use client";

import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** One option in a SlidingTabs control. */
export interface SlidingTabItem {
  /** Stable value selected when this tab is activated. */
  value: string;
  /** Visible tab label. */
  label: string;
}

export interface SlidingTabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  /** Tabs to render, in order. */
  items: SlidingTabItem[];
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the selected value. */
  onValueChange?: (value: string) => void;
  /** Indicator treatment: a hairline underline or a sliding pill. */
  variant?: "underline" | "pill";
}

/**
 * SlidingTabs — a tablist with a shared indicator that follows hover and
 * settles back to the active tab. Selection can be used as a filter or paired
 * with your own panels.
 */
export const SlidingTabs = React.forwardRef<HTMLDivElement, SlidingTabsProps>(
  function SlidingTabs(
    {
      className,
      items,
      value,
      defaultValue,
      onValueChange,
      variant = "underline",
      "aria-label": ariaLabel = "Tabs",
      onKeyDown: onKeyDownProp,
      onPointerLeave: onPointerLeaveProp,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const baseId = useLabelId();
    const [current, setCurrent] = useControllableState<string>({
      value,
      defaultValue: defaultValue ?? items[0]?.value ?? "",
      onChange: onValueChange,
      name: "SlidingTabs",
    });
    const [hovered, setHovered] = React.useState<string | null>(null);
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
    const buttonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
    const leaveTimer = React.useRef<number | null>(null);

    const setTrackRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        trackRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref]
    );

    const targetValue = hovered ?? current;

    React.useLayoutEffect(() => {
      const track = trackRef.current;
      const indicator = indicatorRef.current;

      const measure = () => {
        if (!track || !indicator) return;
        const trackRect = track.getBoundingClientRect();
        const activeButton = buttonRefs.current.get(targetValue);
        const rect = activeButton?.getBoundingClientRect();
        if (!rect || trackRect.width <= 0 || rect.width <= 0) {
          indicator.style.opacity = "0";
          return;
        }
        const x = rect.left - trackRect.left;
        const scale = rect.width / trackRect.width;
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
    }, [targetValue, items]);

    React.useEffect(
      () => () => {
        if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
      },
      []
    );

    const selectIndex = (index: number) => {
      const item = items[index];
      if (!item) return;
      setCurrent(item.value);
      buttonRefs.current.get(item.value)?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDownProp?.(event);
      if (event.defaultPrevented) return;
      const index = items.findIndex((item) => item.value === current);
      const currentIndex = index === -1 ? 0 : index;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          event.preventDefault();
          selectIndex((currentIndex + 1) % items.length);
          break;
        case "ArrowLeft":
        case "ArrowUp":
          event.preventDefault();
          selectIndex((currentIndex - 1 + items.length) % items.length);
          break;
        case "Home":
          event.preventDefault();
          selectIndex(0);
          break;
        case "End":
          event.preventDefault();
          selectIndex(items.length - 1);
          break;
      }
    };

    const handleEnter = (value: string) => {
      if (leaveTimer.current !== null) {
        window.clearTimeout(leaveTimer.current);
        leaveTimer.current = null;
      }
      setHovered(value);
    };

    const handleLeave = () => {
      if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
      leaveTimer.current = window.setTimeout(() => {
        setHovered(null);
        leaveTimer.current = null;
      }, 110);
    };

    return (
      <div
        ref={setTrackRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        onPointerLeave={(event) => {
          onPointerLeaveProp?.(event);
          handleLeave();
        }}
        className={cn(
          "relative inline-flex max-w-full items-center overflow-x-auto no-scrollbar",
          variant === "pill"
            ? "gap-0.5 rounded-lg border border-line bg-soft p-1"
            : "gap-1 border-b border-line",
          className
        )}
        {...props}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-0 w-full origin-left",
            variant === "pill"
              ? "inset-y-1 rounded-md border border-line bg-surface shadow-xs"
              : "bottom-0 h-0.5 rounded-full bg-foreground",
            !reduced &&
              "transition-transform duration-slow ease-spring-soft will-change-transform"
          )}
          style={{ opacity: 0 }}
        />
        {items.map((item) => {
          const active = item.value === current;
          return (
            <button
              key={item.value}
              ref={(node) => {
                if (node) buttonRefs.current.set(item.value, node);
                else buttonRefs.current.delete(item.value);
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setCurrent(item.value)}
              onPointerEnter={() => handleEnter(item.value)}
              onPointerLeave={handleLeave}
              onFocus={() => handleEnter(item.value)}
              onBlur={handleLeave}
              className={cn(
                "relative z-[1] inline-flex h-8 shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors duration-fast",
                variant === "underline" && "rounded-none",
                active ? "text-foreground" : "text-muted hover:text-foreground",
                focusRingInset
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }
);
