"use client";

import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { useControllableState } from "../lib/a11y";
import { usePrefersReducedMotion } from "../lib/motion";
import { advanceSpring, createSpring } from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

/**
 * Switch (toggle squash) — a binary toggle rendered as `role="switch"`.
 *
 * The thumb has a little mass: pressing it squashes the thumb against its
 * trailing edge, travelling stretches it in proportion to velocity, and a
 * lightly underdamped spring settles it with a small overshoot. Only
 * `transform` is animated, so the layout never moves and the track color
 * transitions cleanly without any glow.
 */

const switchVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center rounded-full",
    "before:absolute before:-inset-x-2 before:-inset-y-3 before:content-['']",
    "border border-line-strong bg-soft",
    "transition-[background-color,border-color] duration-fast ease-out motion-reduce:transition-none",
    focusRing,
    "disabled:cursor-not-allowed disabled:opacity-50",
    "data-[state=checked]:border-accent data-[state=checked]:bg-accent",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-5 w-9",
        md: "h-6 w-11",
        lg: "h-7 w-13",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const thumbVariants = cva(
  [
    "pointer-events-none absolute left-[3px] top-1/2 block rounded-full bg-background shadow-sm",
    "will-change-transform",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-3.5",
        md: "size-4.5",
        lg: "size-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

type SwitchSize = "sm" | "md" | "lg";

/** Travel distance in px for each size: track width − 2 × (border + inset) − thumb. */
const TRAVEL: Record<SwitchSize, number> = {
  sm: 16,
  md: 20,
  lg: 26,
};

/** Underdamped position spring: small overshoot (~8%) for a tactile settle. */
const POSITION_SPRING = { stiffness: 420, damping: 26 };
/** Press squash: softer, slightly bouncy on release. */
const SQUASH_SPRING = { stiffness: 300, damping: 15 };

/** Press squash amount → scale. */
const SQUASH_SCALE_X = 0.2;
const SQUASH_SCALE_Y = 0.18;
/** Velocity stretch: 0.0009 per px/s, capped so the thumb never looks broken. */
const STRETCH_PER_VELOCITY = 0.0009;
const STRETCH_MAX = 0.3;

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "size" | "type">,
    VariantProps<typeof switchVariants> {
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the next checked state, before it is committed. */
  onCheckedChange?: (checked: boolean) => void;
  /** Accessible label. Required when there is no visible label or `aria-labelledby`. */
  "aria-label"?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch(
    {
      className,
      size = "md",
      checked,
      defaultChecked = false,
      onCheckedChange,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
      onKeyDown,
      onKeyUp,
      onBlur,
      disabled,
      children,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const [state, setState] = useControllableState<boolean>({
      value: checked,
      defaultValue: defaultChecked,
      onChange: onCheckedChange,
    });

    const resolvedSize: SwitchSize = size ?? "md";
    const buttonRef = React.useRef<HTMLButtonElement | null>(null);
    const thumbRef = React.useRef<HTMLSpanElement | null>(null);
    const inView = useInViewPause(buttonRef);

    const stateRef = React.useRef(state);
    const travelRef = React.useRef(TRAVEL[resolvedSize]);
    const positionRef = React.useRef(createSpring(state ? TRAVEL[resolvedSize] : 0));
    const squashRef = React.useRef(createSpring(0));
    const pressedRef = React.useRef(false);
    const originRef = React.useRef<"0%" | "100%">(state ? "0%" : "100%");
    const rafRef = React.useRef<number | null>(null);
    const lastTimeRef = React.useRef(0);
    const mountedRef = React.useRef(false);
    const reducedRef = React.useRef(reduced);
    reducedRef.current = reduced;
    const stateSizeRef = React.useRef({ state, size: resolvedSize });
    stateSizeRef.current = { state, size: resolvedSize };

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

    const applyThumb = React.useCallback((stretch = 0) => {
      const thumb = thumbRef.current;
      if (!thumb) return;
      const squash = Math.max(-0.18, Math.min(1.15, squashRef.current.value));
      const scaleX = 1 + squash * SQUASH_SCALE_X + stretch;
      const scaleY = 1 - squash * SQUASH_SCALE_Y - stretch * 0.55;
      thumb.style.transform = `translate3d(${positionRef.current.value.toFixed(2)}px, -50%, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
      thumb.style.transformOrigin = `${originRef.current} 50%`;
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
        const dt = Math.min(Math.max((time - lastTimeRef.current) / 1000, 0), 0.064);
        lastTimeRef.current = time;

        const target = stateRef.current ? travelRef.current : 0;
        const movingPosition = advanceSpring(
          positionRef.current,
          target,
          dt,
          POSITION_SPRING
        );
        const movingSquash = advanceSpring(
          squashRef.current,
          pressedRef.current ? 1 : 0,
          dt,
          SQUASH_SPRING
        );
        const stretch = Math.min(
          Math.abs(positionRef.current.velocity) * STRETCH_PER_VELOCITY,
          STRETCH_MAX
        );
        applyThumb(stretch);

        if (movingPosition || movingSquash || pressedRef.current) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          // Settled: remove the transient origin so the resting thumb is plain.
          applyThumb(0);
        }
      },
      [applyThumb]
    );

    const startLoop = React.useCallback(() => {
      if (reducedRef.current || !inView) return;
      if (rafRef.current !== null) return;
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(tick);
    }, [inView, tick]);

    // Keep the spring target in sync with the checked state.
    React.useEffect(() => {
      stateRef.current = state;
      const target = state ? travelRef.current : 0;
      originRef.current = state ? "0%" : "100%";

      if (!mountedRef.current) {
        // First client effect: the SSR style already matches the initial state.
        mountedRef.current = true;
        positionRef.current.value = target;
        positionRef.current.velocity = 0;
        applyThumb(0);
        if (reduced) thumbRef.current?.style.setProperty("opacity", "1");
        return;
      }

      if (reduced || !inView) {
        stopLoop();
        positionRef.current.value = target;
        positionRef.current.velocity = 0;
        squashRef.current.value = 0;
        squashRef.current.velocity = 0;
        applyThumb(0);
        if (reduced && typeof thumbRef.current?.animate === "function") {
          thumbRef.current.animate([{ opacity: 0.55 }, { opacity: 1 }], {
            duration: 120,
            easing: "ease-out",
          });
        }
        return;
      }

      startLoop();
    }, [state, reduced, inView, applyThumb, startLoop, stopLoop]);

    // Measure travel if the track is wider or narrower than the size default.
    React.useEffect(() => {
      const track = buttonRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return;

      const measure = () => {
        const width = track.clientWidth;
        const thumbWidth = thumb.offsetWidth;
        if (width <= 0 || thumbWidth <= 0) return;
        const next = Math.max(0, width - 6 - thumbWidth);
        if (Math.abs(next - travelRef.current) < 0.5) return;
        travelRef.current = next;
        const target = stateRef.current ? next : 0;
        if (reducedRef.current) {
          positionRef.current.value = target;
          positionRef.current.velocity = 0;
          applyThumb(0);
        } else {
          startLoop();
        }
      };

      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(track);
      observer.observe(thumb);
      return () => observer.disconnect();
    }, [applyThumb, startLoop, resolvedSize]);

    // Reset the squash if the control is disabled mid-press or leaves the view.
    React.useEffect(() => {
      if (!disabled && inView) return;
      pressedRef.current = false;
      stopLoop();
      squashRef.current.value = 0;
      squashRef.current.velocity = 0;
      positionRef.current.value = stateRef.current ? travelRef.current : 0;
      positionRef.current.velocity = 0;
      applyThumb(0);
    }, [disabled, inView, applyThumb, stopLoop]);

    React.useEffect(() => {
      const release = () => {
        if (!pressedRef.current) return;
        pressedRef.current = false;
        if (!reducedRef.current) startLoop();
      };
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
      window.addEventListener("blur", release);
      return () => {
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", release);
        window.removeEventListener("blur", release);
      };
    }, [startLoop]);

    React.useEffect(() => stopLoop, [stopLoop]);

    const press = () => {
      if (disabled) return;
      pressedRef.current = true;
      // Squash is anchored on the trailing edge of the pending travel.
      originRef.current = stateRef.current ? "100%" : "0%";
      if (reducedRef.current) return;
      startLoop();
    };

    const release = () => {
      if (!pressedRef.current) return;
      pressedRef.current = false;
      if (!reducedRef.current) startLoop();
    };

    const initialTransform = `translate3d(${state ? TRAVEL[resolvedSize] : 0}px, -50%, 0)`;

    return (
      <button
        ref={setButtonRef}
        type="button"
        role="switch"
        aria-checked={state}
        disabled={disabled}
        data-state={state ? "checked" : "unchecked"}
        data-size={resolvedSize}
        className={cn(switchVariants({ size }), className)}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.defaultPrevented || disabled) return;
          if (event.pointerType === "mouse" && event.button !== 0) return;
          press();
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          release();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if ((event.key === " " || event.key === "Enter") && !event.repeat) {
            press();
          }
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (event.key === " " || event.key === "Enter") release();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          release();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || disabled) return;
          setState(!state);
        }}
        {...props}
      >
        <span
          ref={thumbRef}
          aria-hidden="true"
          data-slot="switch-thumb"
          data-state={state ? "checked" : "unchecked"}
          className={thumbVariants({ size })}
          style={{ transform: initialTransform }}
        />
        {children}
      </button>
    );
  }
);

export { switchVariants, thumbVariants };
