"use client";

import * as React from "react";

import { announce, useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import { advanceSpring, createSpring, type SpringState } from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

export interface LiquidHeartProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "children" | "type"
  > {
  /** Controlled liked state. */
  liked?: boolean;
  /** Initial liked state when uncontrolled. */
  defaultLiked?: boolean;
  /** Called with the next liked state when the heart toggles. */
  onLikedChange?: (liked: boolean) => void;
  /** Optional count rendered next to the heart. */
  count?: number;
  /** Accessible action name. Defaults to `"Like"`. */
  label?: string;
  /** Size of the heart glyph. */
  size?: "sm" | "md" | "lg";
  /** Disable the toggle. */
  disabled?: boolean;
}

/** Heart outline in a 32 × 32 viewBox. */
const HEART_PATH =
  "M16 27.5 C16 27.5 4 20.2 4 11.9 C4 7.8 7.1 5 10.8 5 C13.1 5 15 6.2 16 8 C17 6.2 18.9 5 21.2 5 C24.9 5 28 7.8 28 11.9 C28 20.2 16 27.5 16 27.5 Z";

/** A repeating wave crest with a solid body below it. */
const WAVE_PATH =
  "M0 0 C2.67 -1.9 5.33 -1.9 8 0 S13.33 1.9 16 0 S21.33 -1.9 24 0 S29.33 1.9 32 0 S37.33 -1.9 40 0 S45.33 1.9 48 0 L48 36 L0 36 Z";

const WAVE_PERIOD = 16;
/** Resting wave offset: the crest sits below the heart's bottom point. */
const REST_Y = 33;
/** Liked wave offset: the crest sits above the heart's top lobes. */
const LIKED_Y = 2.4;
const FILL_SPRING = { stiffness: 190, damping: 15 };

const heartSizes = {
  sm: "size-5",
  md: "size-7",
  lg: "size-9",
} as const;

/**
 * LiquidHeart — a like toggle whose SVG heart fills from the bottom with a
 * slow, two-part liquid wave.
 *
 * The wave rides a lightly underdamped spring up into the heart and drains
 * back out when unliked. Only SVG `transform` attributes are animated, the
 * rAF loop pauses while off-screen or the tab is hidden, and reduced motion
 * swaps the liquid for a static filled/unfilled heart. Progress is exposed
 * with `aria-pressed` and a polite live region.
 */
export const LiquidHeart = React.forwardRef<
  HTMLButtonElement,
  LiquidHeartProps
>(function LiquidHeart(
  {
    liked,
    defaultLiked = false,
    onLikedChange,
    count,
    label = "Like",
    size = "md",
    disabled,
    className,
    onClick,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const clipId = `liquid-heart-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [isLiked, setIsLiked] = useControllableState<boolean>({
    value: liked,
    defaultValue: defaultLiked,
    onChange: onLikedChange,
    name: "LiquidHeart",
  });
  const [live, setLive] = React.useState("");

  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const fillRef = React.useRef<SVGGElement | null>(null);
  const waveRef = React.useRef<SVGGElement | null>(null);
  const fillYRef = React.useRef<SpringState>(
    createSpring(isLiked ? LIKED_Y : REST_Y)
  );
  const rafRef = React.useRef<number | null>(null);
  const lastTimeRef = React.useRef(0);
  const phaseRef = React.useRef(0);
  const likedRef = React.useRef(isLiked);
  likedRef.current = isLiked;
  const reducedRef = React.useRef(reduced);
  reducedRef.current = reduced;
  const mountedRef = React.useRef(false);

  const inView = useInViewPause(buttonRef);

  const setButtonRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<HTMLButtonElement | null>).current =
          node;
      }
    },
    [ref]
  );

  const apply = React.useCallback((waveOffset: number) => {
    const y = fillYRef.current.value;
    if (fillRef.current) {
      fillRef.current.setAttribute("transform", `translate(0 ${y.toFixed(2)})`);
    }
    if (waveRef.current) {
      waveRef.current.setAttribute(
        "transform",
        `translate(${waveOffset.toFixed(2)} 0)`
      );
    }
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
      const target = likedRef.current ? LIKED_Y : REST_Y;
      const moving = advanceSpring(fillYRef.current, target, dt, FILL_SPRING);

      if (likedRef.current) {
        // Creep the wave leftward by one full period every ~2.8s.
        phaseRef.current =
          (phaseRef.current + dt * (WAVE_PERIOD / 2.8)) % WAVE_PERIOD;
      } else if (!moving) {
        phaseRef.current = 0;
      }

      apply(-phaseRef.current);
      if (moving || likedRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    },
    [apply]
  );

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== null) return;
    if (typeof window === "undefined") return;
    if (reducedRef.current || !inView) {
      const target = likedRef.current ? LIKED_Y : REST_Y;
      fillYRef.current.value = target;
      fillYRef.current.velocity = 0;
      phaseRef.current = 0;
      apply(0);
      return;
    }
    lastTimeRef.current = performance.now();
    rafRef.current = window.requestAnimationFrame(tick);
  }, [apply, inView, tick]);

  React.useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      apply(-phaseRef.current);
      return;
    }
    if (reduced || !inView) {
      stopLoop();
      const target = isLiked ? LIKED_Y : REST_Y;
      fillYRef.current.value = target;
      fillYRef.current.velocity = 0;
      phaseRef.current = 0;
      apply(0);
      return;
    }
    startLoop();
  }, [isLiked, reduced, inView, apply, startLoop, stopLoop]);

  React.useEffect(() => {
    if (inView && !reduced) startLoop();
    else stopLoop();
  }, [inView, reduced, startLoop, stopLoop]);

  React.useEffect(() => stopLoop, [stopLoop]);

  const countLabel =
    count !== undefined
      ? `${label}, ${count} ${count === 1 ? "like" : "likes"}`
      : label;

  return (
    <>
      <button
        ref={setButtonRef}
        type="button"
        aria-pressed={isLiked}
        aria-label={countLabel}
        disabled={disabled}
        data-liked={isLiked ? "true" : "false"}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || disabled) return;
          const next = !isLiked;
          setIsLiked(next);
          const message = next ? "Liked" : "Like removed";
          setLive(message);
          announce(message);
        }}
        className={cn(
          "group inline-flex h-11 min-w-11 select-none items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium",
          "transition-[color,border-color,background-color] duration-fast ease-out motion-reduce:transition-none",
          isLiked
            ? "border-foreground/25 bg-soft text-foreground"
            : "border-line bg-surface text-muted hover:border-line-strong hover:text-foreground",
          focusRing,
          "disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        <svg
          viewBox="0 0 32 32"
          aria-hidden="true"
          className={cn(
            "shrink-0 overflow-visible transition-transform duration-base ease-spring-soft motion-reduce:transition-none",
            heartSizes[size],
            isLiked ? "scale-105" : "scale-100"
          )}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={HEART_PATH} />
            </clipPath>
          </defs>
          <path
            d={HEART_PATH}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g clipPath={`url(#${clipId})`}>
            <g ref={fillRef} transform={`translate(0 ${REST_Y})`}>
              <g ref={waveRef} transform="translate(0 0)">
                <path d={WAVE_PATH} fill="currentColor" />
              </g>
            </g>
          </g>
        </svg>
        {count !== undefined ? (
          <span className="min-w-6 text-right font-mono text-xs tabular-nums">
            {count}
          </span>
        ) : null}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {live}
      </span>
    </>
  );
});
