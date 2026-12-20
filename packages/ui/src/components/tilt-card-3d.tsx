"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import { clamp, stepSpring } from "../lib/motion-engine";

/**
 * TiltCard3D — a shallow, physical 3D card with layered depth and a soft
 * pointer-following glare.
 *
 * Pointer movement drives CSS custom transforms through a critically damped
 * spring on refs, never React state per frame. The card only requests frames
 * while it is moving and clears `will-change` once it settles. Layers lift
 * along Z with `TiltCard3DLayer`, so content can separate without blurry
 * filters. Touch drags tilt the card without blocking vertical page scroll,
 * and reduced motion keeps the surface completely static.
 */

const SPRING = { stiffness: 200, damping: 28.3 } as const;
const GLARE_STRENGTH = 0.12;

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

const TiltCard3DDepthContext = React.createContext(1);

export interface TiltCard3DLayerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Content placed on the lifted plane. */
  children?: React.ReactNode;
  /**
   * Depth offset in pixels along the Z axis. Clamped to 0–160. Scaled by the
   * surrounding `TiltCard3D`'s `depth` multiplier. Defaults to 24.
   */
  depth?: number;
  /** Additional classes merged onto the layer root with `cn`. */
  className?: string;
}

/**
 * A plane lifted above the card surface. Nest layers or place them beside
 * each other to create depth; the lift comes from `translateZ` so text stays
 * crisp and transforms stay GPU-composited.
 */
export const TiltCard3DLayer = React.forwardRef<
  HTMLDivElement,
  TiltCard3DLayerProps
>(function TiltCard3DLayer(
  { children, depth = 24, className, style, ...props },
  ref
) {
  const depthMultiplier = React.useContext(TiltCard3DDepthContext);
  const safeDepth = clamp(finiteOr(depth, 24), 0, 160);
  const safeMultiplier = clamp(finiteOr(depthMultiplier, 1), 0, 3);
  const z = Math.round(safeDepth * safeMultiplier);

  return (
    <div
      ref={ref}
      data-slot="tilt-card-3d-layer"
      data-depth={z}
      className={cn("preserve-3d relative", className)}
      style={{ transform: `translateZ(${z}px)`, ...style }}
      {...props}
    >
      {children}
    </div>
  );
});

export interface TiltCard3DProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Content inside the tilting surface. */
  children?: React.ReactNode;
  /** Maximum rotation in degrees on each axis. Clamped to 0–20. Defaults to 10. */
  maxTilt?: number;
  /** CSS perspective distance in pixels. Clamped to 400–2400. Defaults to 1000. */
  perspective?: number;
  /**
   * Multiplier applied to every `TiltCard3DLayer` depth. Clamped to 0–3.
   * Defaults to 1.
   */
  depth?: number;
  /** Scale applied while the pointer is engaged. Clamped to 1–1.05. Defaults to 1.015. */
  scale?: number;
  /** Render the soft pointer-following glare on the surface. Defaults to true. */
  glare?: boolean;
  /** Disable pointer and touch tilt entirely. Defaults to false. */
  disabled?: boolean;
  /** Glare colour. Defaults to `var(--foreground)`. */
  glareColor?: string;
  /** Additional classes merged onto the outer perspective wrapper with `cn`. */
  className?: string;
  /** Additional classes merged onto the tilting surface with `cn`. */
  surfaceClassName?: string;
}

/**
 * TiltCard3D wraps content in a shallow perspective surface that tilts toward
 * the pointer with spring inertia. It fills the width of its parent; give the
 * content or wrapper a height when needed. The root forwards a ref, spreads
 * native attributes and merges `className`; the inner tilting surface uses
 * `surfaceClassName`.
 */
export const TiltCard3D = React.forwardRef<HTMLDivElement, TiltCard3DProps>(
  function TiltCard3D(
    {
      children,
      maxTilt = 10,
      perspective = 1000,
      depth = 1,
      scale = 1.015,
      glare = true,
      disabled = false,
      glareColor = "var(--foreground)",
      className,
      surfaceClassName,
      style,
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();

    const safeMaxTilt = clamp(finiteOr(maxTilt, 10), 0, 20);
    const safePerspective = clamp(finiteOr(perspective, 1000), 400, 2400);
    const safeDepth = clamp(finiteOr(depth, 1), 0, 3);
    const safeScale = clamp(finiteOr(scale, 1.015), 1, 1.05);

    const surfaceRef = React.useRef<HTMLDivElement>(null);
    const glareRef = React.useRef<HTMLSpanElement>(null);
    const rafRef = React.useRef<number | null>(null);
    const lastFrameRef = React.useRef(0);
    const activeRef = React.useRef(false);
    const dragRef = React.useRef<{ pointerId: number } | null>(null);
    const reducedRef = React.useRef(reducedMotion);
    const disabledRef = React.useRef(disabled);

    const springsRef = React.useRef({
      rx: { value: 0, velocity: 0 },
      ry: { value: 0, velocity: 0 },
      scale: { value: 1, velocity: 0 },
      glare: { value: 0, velocity: 0 },
      gx: { value: 0.5, velocity: 0 },
      gy: { value: 0.5, velocity: 0 },
    });

    const targetsRef = React.useRef({
      rx: 0,
      ry: 0,
      scale: 1,
      glare: 0,
      gx: 0.5,
      gy: 0.5,
    });

    function applySprings() {
      const surface = surfaceRef.current;
      const springs = springsRef.current;

      if (surface) {
        surface.style.transform = `rotateX(${round(springs.rx.value, 3)}deg) rotateY(${round(
          springs.ry.value,
          3
        )}deg) scale(${round(springs.scale.value, 4)})`;
      }

      if (glareRef.current) {
        glareRef.current.style.opacity = String(
          round(clamp(springs.glare.value, 0, 1) * GLARE_STRENGTH, 3)
        );
        glareRef.current.style.setProperty(
          "--tilt-glare-x",
          `${round(clamp(springs.gx.value, 0, 1) * 100, 1)}%`
        );
        glareRef.current.style.setProperty(
          "--tilt-glare-y",
          `${round(clamp(springs.gy.value, 0, 1) * 100, 1)}%`
        );
      }
    }

    function stopLoop() {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (surfaceRef.current) {
        surfaceRef.current.style.willChange = "";
      }
    }

    function snapTo(rest: boolean) {
      const springs = springsRef.current;
      const targets = targetsRef.current;

      const target = rest
        ? { rx: 0, ry: 0, scale: 1, glare: 0, gx: 0.5, gy: 0.5 }
        : targets;

      springs.rx.value = target.rx;
      springs.ry.value = target.ry;
      springs.scale.value = target.scale;
      springs.glare.value = target.glare;
      springs.gx.value = target.gx;
      springs.gy.value = target.gy;
      springs.rx.velocity = 0;
      springs.ry.velocity = 0;
      springs.scale.velocity = 0;
      springs.glare.velocity = 0;
      springs.gx.velocity = 0;
      springs.gy.velocity = 0;
      applySprings();
    }

    function frame(now: number) {
      rafRef.current = null;

      if (reducedRef.current || disabledRef.current) {
        stopLoop();
        snapTo(true);
        return;
      }

      const dt = clamp((now - lastFrameRef.current) / 1000, 0.001, 0.05);
      lastFrameRef.current = now;

      const springs = springsRef.current;
      const targets = targetsRef.current;

      let moving = stepSpring(springs.rx, targets.rx, dt, SPRING);
      moving = stepSpring(springs.ry, targets.ry, dt, SPRING) || moving;
      moving = stepSpring(springs.scale, targets.scale, dt, SPRING) || moving;
      moving = stepSpring(springs.glare, targets.glare, dt, SPRING) || moving;
      moving = stepSpring(springs.gx, targets.gx, dt, SPRING) || moving;
      moving = stepSpring(springs.gy, targets.gy, dt, SPRING) || moving;

      applySprings();

      if (moving) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        if (surfaceRef.current) surfaceRef.current.style.willChange = "";
      }
    }

    function startLoop() {
      if (reducedRef.current || disabledRef.current) return;
      if (
        typeof window === "undefined" ||
        typeof window.requestAnimationFrame !== "function"
      ) {
        snapTo(false);
        return;
      }
      if (rafRef.current !== null) return;

      if (surfaceRef.current) surfaceRef.current.style.willChange = "transform";
      lastFrameRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(frame);
    }

    function setTargetsFromPoint(clientX: number, clientY: number, rect: DOMRect) {
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = clamp((clientX - rect.left) / rect.width, 0, 1);
      const y = clamp((clientY - rect.top) / rect.height, 0, 1);
      const targets = targetsRef.current;

      targets.ry = (x - 0.5) * 2 * safeMaxTilt;
      targets.rx = (0.5 - y) * 2 * safeMaxTilt;
      targets.scale = safeScale;
      targets.glare = 1;
      targets.gx = x;
      targets.gy = y;
      startLoop();
    }

    function releaseInteraction() {
      activeRef.current = false;
      dragRef.current = null;
      const targets = targetsRef.current;
      targets.rx = 0;
      targets.ry = 0;
      targets.scale = 1;
      targets.glare = 0;
      targets.gx = 0.5;
      targets.gy = 0.5;

      if (reducedRef.current || disabledRef.current) {
        stopLoop();
        snapTo(true);
        return;
      }
      startLoop();
    }

    function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
      onPointerEnter?.(event);
      if (disabled || reducedMotion || event.pointerType === "touch") return;
      if (dragRef.current) return;

      activeRef.current = true;
      setTargetsFromPoint(
        event.clientX,
        event.clientY,
        event.currentTarget.getBoundingClientRect()
      );
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
      onPointerMove?.(event);
      if (disabled || reducedMotion) return;

      if (event.pointerType === "touch") {
        if (dragRef.current?.pointerId !== event.pointerId) return;
      } else if (dragRef.current) {
        if (dragRef.current.pointerId !== event.pointerId) return;
      } else {
        activeRef.current = true;
      }

      setTargetsFromPoint(
        event.clientX,
        event.clientY,
        event.currentTarget.getBoundingClientRect()
      );
    }

    function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
      onPointerDown?.(event);
      if (disabled || reducedMotion) return;
      if (event.pointerType === "mouse") return;
      if (!event.isPrimary) return;

      dragRef.current = { pointerId: event.pointerId };
      activeRef.current = true;
      setTargetsFromPoint(
        event.clientX,
        event.clientY,
        event.currentTarget.getBoundingClientRect()
      );
    }

    function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
      onPointerUp?.(event);
      if (dragRef.current?.pointerId !== event.pointerId) return;
      releaseInteraction();
    }

    function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
      onPointerLeave?.(event);
      releaseInteraction();
    }

    function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
      onPointerCancel?.(event);
      if (dragRef.current && dragRef.current.pointerId !== event.pointerId) {
        return;
      }
      releaseInteraction();
    }

    React.useEffect(() => {
      reducedRef.current = reducedMotion;
      disabledRef.current = disabled;

      if (reducedMotion || disabled) {
        stopLoop();
        activeRef.current = false;
        dragRef.current = null;
        const targets = targetsRef.current;
        targets.rx = 0;
        targets.ry = 0;
        targets.scale = 1;
        targets.glare = 0;
        targets.gx = 0.5;
        targets.gy = 0.5;
        snapTo(true);
      }
    }, [reducedMotion, disabled]);

    React.useEffect(() => {
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }, []);

    return (
      <TiltCard3DDepthContext.Provider value={safeDepth}>
        <div
          ref={ref}
          className={cn("relative touch-pan-y", className)}
          style={{ perspective: `${safePerspective}px`, ...style }}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          {...props}
        >
          <div
            ref={surfaceRef}
            data-slot="tilt-card-3d-surface"
            className={cn(
              "preserve-3d relative min-w-0 rounded-[var(--radius-xl)] border border-line bg-surface p-6 text-foreground shadow-md",
              "transition-[border-color,box-shadow] duration-base ease-standard focus-within:border-line-strong motion-reduce:transition-none",
              surfaceClassName
            )}
            style={{
              transform: "rotateX(0deg) rotateY(0deg) scale(1)",
              transformStyle: "preserve-3d",
            }}
          >
            {children}

            {glare ? (
              <span
                ref={glareRef}
                aria-hidden="true"
                data-slot="tilt-card-3d-glare"
                className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0"
                style={{
                  opacity: 0,
                  background: `radial-gradient(ellipse 60% 50% at var(--tilt-glare-x, 50%) var(--tilt-glare-y, 50%), ${glareColor}, transparent 72%)`,
                }}
              />
            ) : null}
          </div>
        </div>
      </TiltCard3DDepthContext.Provider>
    );
  }
);
