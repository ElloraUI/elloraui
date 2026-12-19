"use client";

import * as React from "react";

import {
  BACKGROUND_SAFE_SCRIM,
  clamp,
  matchesFinePointer,
  watchFinePointer,
} from "../lib/background-runtime";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

/**
 * GridSpotlightBackground — a crisp line grid lit by a pointer spotlight.
 *
 * The base grid is painted with hairlines and a soft edge mask. A second
 * grid, coloured with `spotlightColor`, is revealed through a radial mask
 * that follows the pointer with easing, while a softer halo trails slightly
 * behind. Both positions are CSS custom properties updated on one
 * `requestAnimationFrame` loop, which stops once the spotlight settles.
 *
 * On reduced motion, coarse pointers or `disableAnimation`, the spotlight
 * rests at the center as a static composition. Colours are plain CSS values
 * (`var(--token)`, `light-dark()`) so themes switch without a remount.
 */

export interface GridSpotlightBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Grid cell size in CSS pixels, clamped to 16–120. Defaults to 40. */
  cellSize?: number;
  /** Base hairline colour. Accepts a CSS colour or `var(--token)`. Defaults to `var(--line)`. */
  lineColor?: string;
  /**
   * Highlight colour for the spotlight grid and trail. Accepts a CSS colour
   * or `var(--token)`. Defaults to `var(--accent)`.
   */
  spotlightColor?: string;
  /** Spotlight radius in CSS pixels, clamped to 80–960. Defaults to 240. */
  radius?: number;
  /** Highlight intensity, clamped to 0–2. Defaults to 1. */
  intensity?: number;
  /** Freeze the spotlight at the center. */
  disableAnimation?: boolean;
  /**
   * Wash the center with a soft radial scrim so copy stays readable.
   * Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the layer in a z-10 container. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

const SPOT_MASK =
  "radial-gradient(circle var(--gs-radius) at var(--gs-x) var(--gs-y), rgba(0,0,0,1) 0%, rgba(0,0,0,0.86) 24%, rgba(0,0,0,0.36) 58%, transparent 82%)";

const TRAIL_MASK =
  "radial-gradient(circle calc(var(--gs-radius) * 1.12) at var(--gs-tx) var(--gs-ty), rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.08) 40%, transparent 72%)";

const EDGE_MASK =
  "radial-gradient(ellipse 90% 84% at 50% 46%, black 42%, transparent 100%)";

const STATIC_ALPHA = 0.55;
const SPOT_FACTOR = 0.55;
const TRAIL_FACTOR = 0.22;

type CssVars = React.CSSProperties & Record<`--gs-${string}`, string>;

export const GridSpotlightBackground = React.forwardRef<
  HTMLDivElement,
  GridSpotlightBackgroundProps
>(function GridSpotlightBackground(
  {
    cellSize = 40,
    lineColor = "var(--line)",
    spotlightColor = "var(--accent)",
    radius = 240,
    intensity = 1,
    disableAnimation = false,
    contentSafe = true,
    className,
    children,
    ...props
  },
  ref,
) {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const layerRef = React.useRef<HTMLDivElement | null>(null);
  const spotlightRef = React.useRef<HTMLDivElement | null>(null);
  const trailRef = React.useRef<HTMLDivElement | null>(null);

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const safeCell = clamp(cellSize, 16, 120);
  const safeRadius = clamp(radius, 80, 960);
  const safeIntensity = clamp(intensity, 0, 2);
  const animate = !reducedMotion && !disableAnimation;

  const gridImage = (color: string) =>
    `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`;

  const layerStyle: CssVars = {
    "--gs-x": "50%",
    "--gs-y": "46%",
    "--gs-tx": "50%",
    "--gs-ty": "46%",
    "--gs-radius": `${safeRadius}px`,
    "--gs-intensity": String(safeIntensity),
    maskImage: EDGE_MASK,
    WebkitMaskImage: EDGE_MASK,
  };

  React.useEffect(() => {
    const rootNode = rootRef.current;
    const layerNode = layerRef.current;
    if (!rootNode || !layerNode) return;
    const root: HTMLDivElement = rootNode;
    const layer: HTMLDivElement = layerNode;

    const pointerTarget: HTMLElement = root.parentElement ?? root;

    let x = 50;
    let y = 46;
    let targetX = 50;
    let targetY = 46;
    let trailX = 50;
    let trailY = 46;
    let alpha = STATIC_ALPHA;

    let pointerActive = false;
    let interactive = matchesFinePointer() && animate;
    let visible = true;
    let running = false;
    let frame = 0;
    let lastFrame = 0;

    function apply() {
      layer.style.setProperty("--gs-x", `${x.toFixed(2)}%`);
      layer.style.setProperty("--gs-y", `${y.toFixed(2)}%`);
      layer.style.setProperty("--gs-tx", `${trailX.toFixed(2)}%`);
      layer.style.setProperty("--gs-ty", `${trailY.toFixed(2)}%`);

      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = clamp(
          alpha * SPOT_FACTOR * safeIntensity,
          0,
          1,
        ).toFixed(3);
      }

      if (trailRef.current) {
        trailRef.current.style.opacity = clamp(
          alpha * TRAIL_FACTOR * safeIntensity,
          0,
          1,
        ).toFixed(3);
      }
    }

    function resetStatic() {
      x = 50;
      y = 46;
      targetX = 50;
      targetY = 46;
      trailX = 50;
      trailY = 46;
      alpha = STATIC_ALPHA;
      pointerActive = false;
      apply();
    }

    function tick(now: number) {
      if (!running) return;

      if (document.hidden) {
        stop();
        return;
      }

      const dt = lastFrame ? Math.min(48, Math.max(0, now - lastFrame)) : 16.67;
      lastFrame = now;
      const step = dt / 16.67;
      const ease = 1 - Math.pow(1 - 0.14, step);
      const trailEase = 1 - Math.pow(1 - 0.045, step);
      const alphaEase = 1 - Math.pow(1 - 0.1, step);

      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      trailX += (x - trailX) * trailEase;
      trailY += (y - trailY) * trailEase;
      alpha += ((pointerActive ? 1 : 0) - alpha) * alphaEase;

      const xSettled = Math.abs(targetX - x) < 0.02;
      const ySettled = Math.abs(targetY - y) < 0.02;
      const trailSettled =
        Math.abs(x - trailX) < 0.03 && Math.abs(y - trailY) < 0.03;
      const alphaTarget = pointerActive ? 1 : 0;
      const alphaSettled = Math.abs(alphaTarget - alpha) < 0.004;

      if (xSettled && ySettled && trailSettled && alphaSettled) {
        x = targetX;
        y = targetY;
        trailX = x;
        trailY = y;
        alpha = alphaTarget;
        apply();
        stop();
        return;
      }

      apply();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (running || !interactive || !animate || !visible || document.hidden) {
        return;
      }

      running = true;
      lastFrame = 0;
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function onPointerMove(event: PointerEvent) {
      if (!interactive || event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nextX = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
      const nextY = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);

      targetX = nextX;
      targetY = nextY;
      if (!pointerActive) {
        x = nextX;
        y = nextY;
        trailX = nextX;
        trailY = nextY;
      }
      pointerActive = true;
      start();
    }

    function onPointerLeave() {
      if (!pointerActive) return;
      pointerActive = false;
      start();
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stop();
      } else if (interactive) {
        if (pointerActive) {
          start();
        } else if (alpha > 0.004) {
          start();
        }
      }
    }

    function syncInteractivity() {
      interactive = matchesFinePointer() && animate;
      if (!interactive) {
        stop();
        resetStatic();
      }
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (!interactive) apply();
          });
    resizeObserver?.observe(root);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              visible = entry ? entry.isIntersecting : true;
              if (!visible) {
                stop();
              } else if (interactive && (pointerActive || alpha > 0.004)) {
                start();
              }
            },
            { rootMargin: "120px 0px" },
          );
    intersectionObserver?.observe(root);

    const stopWatchingPointer = watchFinePointer(syncInteractivity);

    pointerTarget.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    pointerTarget.addEventListener("pointercancel", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (animate) {
      x = 50;
      y = 46;
      targetX = 50;
      targetY = 46;
      trailX = 50;
      trailY = 46;
      alpha = 0;
      apply();
    } else {
      resetStatic();
    }

    syncInteractivity();

    return () => {
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      stopWatchingPointer();
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [animate, safeIntensity]);

  return (
    <div
      ref={setRef}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={layerStyle}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: gridImage(lineColor),
            backgroundSize: `${safeCell}px ${safeCell}px`,
            backgroundPosition: "center",
            opacity: 0.9,
          }}
        />

        <div
          ref={spotlightRef}
          className="absolute inset-0"
          style={{
            backgroundImage: gridImage(spotlightColor),
            backgroundSize: `${safeCell}px ${safeCell}px`,
            backgroundPosition: "center",
            maskImage: SPOT_MASK,
            WebkitMaskImage: SPOT_MASK,
            opacity: animate
              ? 0
              : clamp(STATIC_ALPHA * SPOT_FACTOR * safeIntensity, 0, 1),
          }}
        />

        <div
          ref={trailRef}
          className="absolute inset-0"
          style={{
            background: spotlightColor,
            maskImage: TRAIL_MASK,
            WebkitMaskImage: TRAIL_MASK,
            opacity: animate
              ? 0
              : clamp(STATIC_ALPHA * TRAIL_FACTOR * safeIntensity, 0, 1),
          }}
        />
      </div>

      {contentSafe && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: BACKGROUND_SAFE_SCRIM }}
        />
      )}

      {children != null ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
});
