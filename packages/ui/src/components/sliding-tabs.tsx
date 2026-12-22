"use client";

import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  advanceSpring,
  clampStagger,
  createSpring,
  createVelocityTracker,
  pushVelocitySample,
  resetVelocityTracker,
  snapToNearest,
  type SpringState,
} from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

/** One option in a SlidingTabs control. */
export interface SlidingTabItem {
  /** Stable value selected when this tab is activated. */
  value: string;
  /** Visible tab label. */
  label: string;
  /** Optional decorative icon rendered before the label. */
  icon?: React.ReactNode;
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

interface TabBox {
  x: number;
  width: number;
}

/** Indicator spring: quick to arrive, with a small tactile settle. */
const INDICATOR_SPRING = { stiffness: 360, damping: 32 };
/** Stretch spring: softer, so the pill relaxes smoothly after a flick. */
const STRETCH_SPRING = { stiffness: 220, damping: 22 };
/** Maximum drag stretch as a scale delta (1 ± 0.16). */
const STRETCH_MAX = 0.16;
/** Pointer travel in px before a press becomes a scrub. */
const DRAG_THRESHOLD = 6;
/**
 * Stagger cap mirrored from the motion rules: the indicator never lags behind
 * the pointer by more than a few frames.
 */
const MAX_SNAP_LOOKAHEAD = clampStagger(40) / 1000 + 0.08;

/**
 * SlidingTabs — a tablist with one shared indicator that glides between tabs.
 *
 * - Pointer hover previews a tab with a gliding indicator on fine pointers.
 * - Drag horizontally across the list to scrub; the pill follows the pointer,
 *   stretches with velocity and snaps to the nearest tab (with a flick’s
 *   momentum) on release.
 * - Keyboard follows the WAI-ARIA tabs pattern with roving focus and
 *   automatic activation (Arrow keys, Home, End).
 * - Pauses while off-screen or the tab is hidden, and reduces to instant
 *   movement when the user prefers reduced motion.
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
      onPointerDown: onPointerDownProp,
      style,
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
    const [fades, setFades] = React.useState({ left: false, right: false });

    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
    const buttonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
    const leaveTimer = React.useRef<number | null>(null);
    const rafRef = React.useRef<number | null>(null);
    const lastTimeRef = React.useRef(0);
    const mountedRef = React.useRef(false);

    const xRef = React.useRef<SpringState>(createSpring(0));
    const widthRef = React.useRef<SpringState>(createSpring(0));
    const stretchRef = React.useRef<SpringState>(createSpring(1));
    const targetRef = React.useRef({ x: 0, width: 0, stretch: 1 });
    const boxesRef = React.useRef<Map<string, TabBox>>(new Map());

    const draggingRef = React.useRef(false);
    const pressRef = React.useRef<{
      pointerId: number;
      startX: number;
      active: boolean;
    } | null>(null);
    const velocityRef = React.useRef(createVelocityTracker());
    const suppressClickRef = React.useRef(false);
    const suppressTimer = React.useRef<number | null>(null);

    const reducedRef = React.useRef(reduced);
    reducedRef.current = reduced;
    const inView = useInViewPause(trackRef);

    const currentRef = React.useRef(current);
    currentRef.current = current;
    const hoveredRef = React.useRef(hovered);
    hoveredRef.current = hovered;
    const itemsRef = React.useRef(items);
    itemsRef.current = items;

    const setTrackRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        trackRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
        }
      },
      [ref]
    );

    const applyIndicator = React.useCallback(() => {
      const indicator = indicatorRef.current;
      if (!indicator) return;
      const x = xRef.current.value;
      const width = widthRef.current.value;
      const stretch = stretchRef.current.value;
      indicator.style.width = `${Math.max(0, width).toFixed(2)}px`;
      indicator.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scaleX(${stretch.toFixed(4)})`;
      indicator.style.transformOrigin =
        stretch >= 1 ? "0% 50%" : "100% 50%";
      indicator.style.opacity = width > 0.5 ? "1" : "0";
    }, []);

    const stopLoop = React.useCallback(() => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }, []);

    const tick = React.useCallback(
      (time: number) => {
        rafRef.current = null;
        const dt = Math.min(
          Math.max((time - lastTimeRef.current) / 1000, 0),
          0.064
        );
        lastTimeRef.current = time;
        const target = targetRef.current;
        const movingX = advanceSpring(
          xRef.current,
          target.x,
          dt,
          INDICATOR_SPRING
        );
        const movingW = advanceSpring(
          widthRef.current,
          target.width,
          dt,
          INDICATOR_SPRING
        );
        const movingS = advanceSpring(
          stretchRef.current,
          target.stretch,
          dt,
          STRETCH_SPRING
        );
        applyIndicator();
        if (movingX || movingW || movingS) {
          rafRef.current = window.requestAnimationFrame(tick);
        }
      },
      [applyIndicator]
    );

    const startLoop = React.useCallback(() => {
      if (rafRef.current !== null) return;
      if (typeof window === "undefined") return;
      if (reducedRef.current || !inView) {
        const target = targetRef.current;
        xRef.current.value = target.x;
        xRef.current.velocity = 0;
        widthRef.current.value = target.width;
        widthRef.current.velocity = 0;
        stretchRef.current.value = target.stretch;
        stretchRef.current.velocity = 0;
        applyIndicator();
        return;
      }
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(tick);
    }, [applyIndicator, inView, tick]);

    /** Measure every tab in the scroll container's content coordinates. */
    const measureBoxes = React.useCallback(() => {
      const track = trackRef.current;
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const next = new Map<string, TabBox>();
      for (const item of itemsRef.current) {
        const button = buttonRefs.current.get(item.value);
        if (!button) continue;
        const rect = button.getBoundingClientRect();
        if (rect.width <= 0) continue;
        next.set(item.value, {
          x: rect.left - trackRect.left + track.scrollLeft,
          width: rect.width,
        });
      }
      boxesRef.current = next;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const left = track.scrollLeft > 1;
      const right = maxScroll > 1 && track.scrollLeft < maxScroll - 1;
      setFades((previous) =>
        previous.left === left && previous.right === right
          ? previous
          : { left, right }
      );
    }, []);

    /** Point the indicator at a tab value (or snap instantly on resize). */
    const syncTarget = React.useCallback(
      (value: string, instant = false) => {
        measureBoxes();
        const box = boxesRef.current.get(value);
        if (!box) {
          if (indicatorRef.current) indicatorRef.current.style.opacity = "0";
          return;
        }
        targetRef.current = {
          ...targetRef.current,
          x: box.x,
          width: box.width,
        };
        if (instant || !mountedRef.current || reducedRef.current) {
          xRef.current.value = box.x;
          xRef.current.velocity = 0;
          widthRef.current.value = box.width;
          widthRef.current.velocity = 0;
          stretchRef.current.value = 1;
          stretchRef.current.velocity = 0;
          applyIndicator();
          return;
        }
        startLoop();
      },
      [applyIndicator, measureBoxes, startLoop]
    );

    const commitValue = React.useCallback(
      (next: string) => {
        setCurrent(next);
      },
      [setCurrent]
    );

    const selectIndex = (index: number) => {
      const item = itemsRef.current[index];
      if (!item) return;
      commitValue(item.value);
      buttonRefs.current.get(item.value)?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDownProp?.(event);
      if (event.defaultPrevented) return;
      const list = itemsRef.current;
      if (list.length === 0) return;
      const index = list.findIndex((item) => item.value === currentRef.current);
      const currentIndex = index === -1 ? 0 : index;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          event.preventDefault();
          selectIndex((currentIndex + 1) % list.length);
          break;
        case "ArrowLeft":
        case "ArrowUp":
          event.preventDefault();
          selectIndex((currentIndex - 1 + list.length) % list.length);
          break;
        case "Home":
          event.preventDefault();
          selectIndex(0);
          break;
        case "End":
          event.preventDefault();
          selectIndex(list.length - 1);
          break;
      }
    };

    const clearLeaveTimer = () => {
      if (leaveTimer.current !== null) {
        window.clearTimeout(leaveTimer.current);
        leaveTimer.current = null;
      }
    };

    const handleEnter = (value: string) => {
      clearLeaveTimer();
      if (draggingRef.current) return;
      setHovered(value);
    };

    const handleLeave = () => {
      clearLeaveTimer();
      leaveTimer.current = window.setTimeout(() => {
        setHovered(null);
        leaveTimer.current = null;
      }, 110);
    };

    /* --- Indicator target follows hover (or current) -------------------- */
    React.useLayoutEffect(() => {
      if (draggingRef.current) return;
      const targetValue = hovered ?? current;
      const instant = !mountedRef.current;
      syncTarget(targetValue, instant);
      mountedRef.current = true;
    }, [current, hovered, items, syncTarget]);

    /* --- Re-measure on size changes ------------------------------------- */
    React.useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const remeasure = () => {
        if (draggingRef.current) return;
        syncTarget(hoveredRef.current ?? currentRef.current, true);
        if (!reducedRef.current) startLoop();
      };
      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(remeasure)
          : null;
      observer?.observe(track);
      for (const item of items) {
        const button = buttonRefs.current.get(item.value);
        if (button) observer?.observe(button);
      }
      window.addEventListener("resize", remeasure);
      const onScroll = () => measureBoxes();
      track.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        observer?.disconnect();
        window.removeEventListener("resize", remeasure);
        track.removeEventListener("scroll", onScroll);
      };
    }, [items, measureBoxes, startLoop, syncTarget]);

    /* --- Pause off-screen / hidden, cancel any scrub -------------------- */
    React.useEffect(() => {
      if (inView) return;
      stopLoop();
      if (draggingRef.current) {
        draggingRef.current = false;
        pressRef.current = null;
      }
      targetRef.current = { ...targetRef.current, stretch: 1 };
      const value = hoveredRef.current ?? currentRef.current;
      syncTarget(value, true);
    }, [inView, stopLoop, syncTarget]);

    React.useEffect(
      () => () => {
        stopLoop();
        clearLeaveTimer();
        if (suppressTimer.current !== null) {
          window.clearTimeout(suppressTimer.current);
        }
      },
      [stopLoop]
    );

    /* --- Drag scrubbing ------------------------------------------------ */
    const beginDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (itemsRef.current.length < 2) return;
      clearLeaveTimer();
      pressRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        active: false,
      };
      resetVelocityTracker(velocityRef.current, event.clientX, performance.now());
    };

    const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      const press = pressRef.current;
      if (!press || press.pointerId !== event.pointerId) return;
      const track = trackRef.current;
      if (!track) return;

      if (!press.active) {
        if (Math.abs(event.clientX - press.startX) < DRAG_THRESHOLD) return;
        press.active = true;
        draggingRef.current = true;
        track.setPointerCapture?.(event.pointerId);
        setHovered(null);
        measureBoxes();
        resetVelocityTracker(velocityRef.current, event.clientX, performance.now());
      }

      const trackRect = track.getBoundingClientRect();
      const pointerX = event.clientX - trackRect.left + track.scrollLeft;
      const boxes = [...boxesRef.current.values()];
      if (boxes.length === 0) return;

      // Choose the width of the tab nearest under the pointer so the pill
      // morphs between tabs of different sizes while scrubbing.
      let nearest = boxes[0];
      let nearestDistance = Number.POSITIVE_INFINITY;
      for (const box of boxes) {
        const center = box.x + box.width / 2;
        const distance = Math.abs(center - pointerX);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = box;
        }
      }

      const minX = boxes[0].x;
      const lastBox = boxes[boxes.length - 1];
      const maxX = Math.max(minX, lastBox.x + lastBox.width - nearest.width);
      const nextX = Math.min(Math.max(pointerX - nearest.width / 2, minX), maxX);

      const velocity = pushVelocitySample(
        velocityRef.current,
        event.clientX,
        performance.now()
      );
      const stretchTarget =
        1 +
        Math.max(
          -STRETCH_MAX,
          Math.min(STRETCH_MAX, velocity * 0.00012)
        );

      targetRef.current = {
        x: nextX,
        width: nearest.width,
        stretch: stretchTarget,
      };

      if (reducedRef.current || !inView) {
        xRef.current.value = nextX;
        xRef.current.velocity = 0;
        widthRef.current.value = nearest.width;
        widthRef.current.velocity = 0;
        stretchRef.current.value = stretchTarget;
        applyIndicator();
      } else {
        startLoop();
      }
    };

    const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      const press = pressRef.current;
      if (!press || press.pointerId !== event.pointerId) return;
      pressRef.current = null;
      if (!press.active) return;

      const track = trackRef.current;
      if (track?.hasPointerCapture?.(event.pointerId)) {
        track.releasePointerCapture?.(event.pointerId);
      }
      draggingRef.current = false;

      // Suppress the click that would otherwise fire on the tab where the
      // drag began and override the snapped selection.
      suppressClickRef.current = true;
      if (suppressTimer.current !== null) {
        window.clearTimeout(suppressTimer.current);
      }
      suppressTimer.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimer.current = null;
      }, 0);

      const boxes = [...boxesRef.current.values()];
      if (boxes.length === 0) return;
      const points = boxes.map((box) => box.x);
      const currentX = xRef.current.value;
      const velocity = velocityRef.current.velocity;
      const index = snapToNearest(
        currentX,
        points,
        velocity,
        MAX_SNAP_LOOKAHEAD
      );
      const list = itemsRef.current;
      const chosen = index >= 0 ? list[index] : undefined;
      const targetItem = chosen ?? list[0];
      if (targetItem) {
        commitValue(targetItem.value);
      }

      if (reducedRef.current || !inView) {
        targetRef.current = { ...targetRef.current, stretch: 1 };
        if (targetItem) syncTarget(targetItem.value, true);
        return;
      }

      targetRef.current = { ...targetRef.current, stretch: 1 };
      if (targetItem) syncTarget(targetItem.value);
      startLoop();
    };

    return (
      <div
        ref={setTrackRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          onPointerDownProp?.(event);
          if (event.defaultPrevented) return;
          beginDrag(event);
        }}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(event) => {
          onPointerLeaveProp?.(event);
          handleLeave();
        }}
        style={{
          ...style,
          ...(fades.left || fades.right
            ? {
                maskImage: edgeMask(fades.left, fades.right),
                WebkitMaskImage: edgeMask(fades.left, fades.right),
              }
            : null),
        }}
        className={cn(
          "relative inline-flex max-w-full touch-pan-y select-none items-center overflow-x-auto no-scrollbar",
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
            "pointer-events-none absolute left-0 top-0 z-0 will-change-transform",
            variant === "pill"
              ? "rounded-md border border-line bg-surface shadow-xs"
              : "rounded-full bg-foreground",
          )}
          style={{
            opacity: 0,
            height: variant === "pill" ? undefined : 2,
            ...(variant === "pill"
              ? { top: 4, bottom: 4 }
              : { bottom: 0, top: "auto" }),
          }}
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
              onClick={(event) => {
                if (suppressClickRef.current) {
                  event.preventDefault();
                  return;
                }
                commitValue(item.value);
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse") return;
                handleEnter(item.value);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "mouse") return;
                handleLeave();
              }}
              onFocus={() => handleEnter(item.value)}
              onBlur={handleLeave}
              className={cn(
                "relative z-[1] inline-flex h-11 min-w-11 shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-medium",
                "transition-colors duration-fast ease-out motion-reduce:transition-none",
                variant === "underline" && "rounded-none",
                active ? "text-foreground" : "text-muted hover:text-foreground",
                focusRingInset
              )}
            >
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
                >
                  {item.icon}
                </span>
              ) : null}
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }
);

function edgeMask(left: boolean, right: boolean): string {
  if (left && right) {
    return "linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)";
  }
  if (left) {
    return "linear-gradient(to right, transparent 0, black 16px, black 100%)";
  }
  return "linear-gradient(to right, black 0, black calc(100% - 16px), transparent 100%)";
}
