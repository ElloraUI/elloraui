"use client";

import * as React from "react";

import {
  BACKGROUND_EDGE_MASK,
  BACKGROUND_SAFE_SCRIM,
  TAU,
  clamp,
  matchesFinePointer,
  resolveCssColor,
  watchFinePointer,
  watchTheme,
} from "../lib/background-runtime";
import { cn } from "../lib/cn";
import { simplex2 } from "../lib/flow-noise";
import { usePrefersReducedMotion } from "../lib/motion";

/**
 * HalftoneBackground — a rotated halftone dot lattice with softly pulsing
 * radius.
 *
 * Every dot’s diameter is driven by layered sine waves plus smooth simplex
 * noise, then eased toward its target each frame. Dot centres are precomputed
 * per resize and each frame blits a small cached circle sprite for the eased
 * radius — far faster than rasterising thousands of arcs every frame. On fine
 * pointers, nearby dots swell gently and relax back when the pointer leaves.
 *
 * The canvas is decorative (`aria-hidden`, `pointer-events-none`) and faded
 * at the edges. `prefers-reduced-motion` and `disableAnimation` render one
 * static frame, and coarse pointers never react to the pointer.
 */

const SPRITE_BUCKETS = 32;

export interface HalftoneBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Dot lattice spacing in CSS pixels, clamped to 10–64. Defaults to 20. */
  spacing?: number;
  /** Maximum dot diameter in CSS pixels, clamped to 1–16. Defaults to 6. */
  maxDotSize?: number;
  /**
   * Dot colour. Accepts any CSS colour, `var(--token)` or `light-dark()`.
   * Defaults to the theme `--foreground` token.
   */
  dotColor?: string;
  /** Lattice rotation in degrees, clamped to -180–180. Defaults to -24. */
  angle?: number;
  /** Pulse speed multiplier, clamped to 0–3. Defaults to 1. */
  speed?: number;
  /**
   * Let a fine pointer enlarge nearby dots with eased falloff. Coarse
   * pointers are always ignored. Defaults to true.
   */
  enableMouseInteraction?: boolean;
  /** Freeze the lattice on one static frame. */
  disableAnimation?: boolean;
  /**
   * Wash the center with a soft radial scrim so copy stays readable.
   * Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the lattice in a z-10 layer. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

export const HalftoneBackground = React.forwardRef<
  HTMLDivElement,
  HalftoneBackgroundProps
>(function HalftoneBackground(
  {
    spacing = 20,
    maxDotSize = 6,
    dotColor = "var(--foreground)",
    angle = -24,
    speed = 1,
    enableMouseInteraction = true,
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
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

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

  const safeSpacing = clamp(spacing, 10, 64);
  const safeMaxDotSize = clamp(maxDotSize, 1, 16);
  const safeAngle = clamp(angle, -180, 180);
  const safeSpeed = clamp(speed, 0, 3);
  const animateRule = !reducedMotion && !disableAnimation;

  React.useEffect(() => {
    const rootNode = rootRef.current;
    const canvasNode = canvasRef.current;
    if (!rootNode || !canvasNode) return;

    const context = canvasNode.getContext("2d");
    if (!context) return;
    const root: HTMLDivElement = rootNode;
    const canvas: HTMLCanvasElement = canvasNode;
    const ctx: CanvasRenderingContext2D = context;

    const pointerTarget: HTMLElement = root.parentElement ?? root;
    const maxRadius = safeMaxDotSize / 2;
    const pointerRadius = Math.max(140, safeSpacing * 6.5);
    const pointerRadiusSq = pointerRadius * pointerRadius;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let count = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let us = new Float32Array(0);
    let vs = new Float32Array(0);
    let radii = new Float32Array(0);
    let sprites: Array<HTMLCanvasElement | undefined> = [];

    let colorResolved = "currentColor";
    let time = 0;
    let initialized = false;
    let running = false;
    let frame = 0;
    let lastFrame = 0;
    let visible = true;
    let interactive = false;

    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerStrength = 0;

    function readColor() {
      colorResolved = resolveCssColor(root, dotColor);
    }

    function buildSprites() {
      sprites = [];

      for (let bucket = 1; bucket <= SPRITE_BUCKETS; bucket += 1) {
        const radiusPx = ((maxRadius * bucket) / SPRITE_BUCKETS) * dpr;
        const size = Math.max(2, Math.ceil(radiusPx * 2) + 2);
        const sprite = document.createElement("canvas");
        sprite.width = size;
        sprite.height = size;

        const spriteContext = sprite.getContext("2d");
        if (!spriteContext) continue;

        spriteContext.fillStyle = colorResolved;
        spriteContext.beginPath();
        spriteContext.arc(size / 2, size / 2, Math.max(0.5, radiusPx), 0, TAU);
        spriteContext.fill();
        sprites[bucket] = sprite;
      }
    }

    function targetRadius(u: number, v: number, t: number) {
      const warp = Math.sin(v * 0.014 + t * 0.35) * 1.15;
      const waveA = Math.sin(u * 0.018 + warp + t * 0.55);
      const waveB = Math.cos(v * 0.022 - t * 0.42 + waveA * 0.75);
      const noise = simplex2(u * 0.0031 + 5.6, v * 0.0031 - 1.9 + t * 0.09);

      const factor = clamp(0.46 + 0.24 * waveA + 0.17 * waveB + 0.2 * noise, 0, 1);
      const smooth = factor * factor * (3 - 2 * factor);

      return maxRadius * (0.16 + 0.84 * smooth);
    }

    function buildLattice() {
      const rad = (safeAngle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cx = width / 2;
      const cy = height / 2;

      const corners: Array<[number, number]> = [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ];

      let minU = Infinity;
      let maxU = -Infinity;
      let minV = Infinity;
      let maxV = -Infinity;

      for (const [px, py] of corners) {
        const dx = px - cx;
        const dy = py - cy;
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        if (u < minU) minU = u;
        if (u > maxU) maxU = u;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }

      const minI = Math.floor(minU / safeSpacing) - 1;
      const maxI = Math.ceil(maxU / safeSpacing) + 1;
      const minJ = Math.floor(minV / safeSpacing) - 1;
      const maxJ = Math.ceil(maxV / safeSpacing) + 1;

      const cols = Math.max(1, maxI - minI + 1);
      const rows = Math.max(1, maxJ - minJ + 1);
      count = cols * rows;

      xs = new Float32Array(count);
      ys = new Float32Array(count);
      us = new Float32Array(count);
      vs = new Float32Array(count);
      radii = new Float32Array(count);

      let index = 0;
      for (let j = minJ; j <= maxJ; j += 1) {
        const v = j * safeSpacing;
        for (let i = minI; i <= maxI; i += 1) {
          const u = i * safeSpacing;
          xs[index] = Math.round(
            (cx + u * cos - v * sin) * dpr,
          );
          ys[index] = Math.round(
            (cy + u * sin + v * cos) * dpr,
          );
          us[index] = u;
          vs[index] = v;
          index += 1;
        }
      }

      initialized = false;
    }

    function clearCanvas() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }

    function renderFrame(t: number, dtSec: number, snap: boolean) {
      clearCanvas();

      const pointerEase = snap ? 1 : 1 - Math.exp(-dtSec * 10);
      pointerStrength +=
        ((pointerActive && interactive ? 1 : 0) - pointerStrength) *
        pointerEase;
      pointerX += (targetPointerX - pointerX) * pointerEase;
      pointerY += (targetPointerY - pointerY) * pointerEase;

      const radiusEase = snap ? 1 : 1 - Math.exp(-dtSec * 12);
      const boostActive = pointerStrength > 0.002;
      const maxRadiusPx = maxRadius * dpr;

      ctx.globalAlpha = 0.62;

      for (let index = 0; index < count; index += 1) {
        let radiusCss = targetRadius(us[index], vs[index], t);

        if (boostActive) {
          const dx = xs[index] / dpr - pointerX;
          const dy = ys[index] / dpr - pointerY;
          const distanceSq = dx * dx + dy * dy;

          if (distanceSq < pointerRadiusSq) {
            const distance = Math.sqrt(distanceSq);
            const falloff = 1 - distance / pointerRadius;
            const boost =
              falloff * falloff * (3 - 2 * falloff) * pointerStrength;
            radiusCss = Math.min(
              maxRadius,
              radiusCss + maxRadius * 0.82 * boost,
            );
          }
        }

        if (snap || !initialized) {
          radii[index] = radiusCss;
        } else {
          radii[index] += (radiusCss - radii[index]) * radiusEase;
        }

        const current = radii[index];
        if (current < 0.08) continue;

        const x = xs[index];
        const y = ys[index];
        if (
          x < -maxRadiusPx ||
          x > canvas.width + maxRadiusPx ||
          y < -maxRadiusPx ||
          y > canvas.height + maxRadiusPx
        ) {
          continue;
        }

        const bucket = Math.max(
          1,
          Math.min(
            SPRITE_BUCKETS,
            Math.round((current / maxRadius) * SPRITE_BUCKETS),
          ),
        );
        const sprite = sprites[bucket];
        if (!sprite) continue;

        ctx.drawImage(
          sprite,
          x - Math.floor(sprite.width / 2),
          y - Math.floor(sprite.height / 2),
        );
      }

      initialized = true;
      ctx.globalAlpha = 1;
    }

    function canAnimate() {
      if (!visible) return false;
      if (typeof document !== "undefined" && document.hidden) return false;
      return true;
    }

    function loop(now: number) {
      if (!running) return;

      if (!canAnimate()) {
        stop();
        return;
      }

      const dt = lastFrame
        ? Math.min(48, Math.max(0, now - lastFrame))
        : 16.67;
      lastFrame = now;
      const dtSec = dt / 1000;

      time += dtSec * safeSpeed;
      renderFrame(time, dtSec, false);

      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (running || !animateRule || !canAnimate()) return;

      running = true;
      lastFrame = 0;
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function paintStatic() {
      stop();
      time = 0;
      pointerActive = false;
      pointerStrength = 0;
      renderFrame(0, 0, true);
    }

    function resize() {
      // Read layout size rather than the transformed bounding rect so an
      // ancestor scale animation (the preview dialog) cannot leave the
      // backing store slightly undersized and blurry.
      const rect = root.getBoundingClientRect();
      const nextWidth = Math.max(1, root.clientWidth || rect.width);
      const nextHeight = Math.max(1, root.clientHeight || rect.height);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(nextWidth * nextDpr));
      const pixelHeight = Math.max(1, Math.round(nextHeight * nextDpr));

      if (
        nextWidth === width &&
        nextHeight === height &&
        pixelWidth === canvas.width &&
        pixelHeight === canvas.height
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;

      buildLattice();
      readColor();
      buildSprites();
      clearCanvas();

      if (animateRule) {
        if (!running) start();
      } else {
        paintStatic();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!interactive || event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nextX = event.clientX - rect.left;
      const nextY = event.clientY - rect.top;

      if (!pointerActive) {
        pointerX = nextX;
        pointerY = nextY;
      }

      targetPointerX = nextX;
      targetPointerY = nextY;
      pointerActive = true;
    }

    function onPointerLeave() {
      pointerActive = false;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stop();
      } else if (animateRule) {
        start();
      }
    }

    function syncInteractivity() {
      interactive =
        animateRule && enableMouseInteraction && matchesFinePointer();

      if (!interactive) {
        pointerActive = false;
      }
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(resize);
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
              } else if (animateRule) {
                start();
              }
            },
            { rootMargin: "120px 0px" },
          );
    intersectionObserver?.observe(root);

    const stopWatchingPointer = watchFinePointer(syncInteractivity);
    const stopWatchingTheme = watchTheme(root, () => {
      readColor();
      buildSprites();

      if (!animateRule) {
        paintStatic();
      }
    });

    pointerTarget.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    pointerTarget.addEventListener("pointercancel", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    resize();
    syncInteractivity();

    return () => {
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      stopWatchingPointer();
      stopWatchingTheme();
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [
    animateRule,
    dotColor,
    enableMouseInteraction,
    safeAngle,
    safeMaxDotSize,
    safeSpacing,
    safeSpeed,
  ]);

  return (
    <div
      ref={setRef}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          maskImage: BACKGROUND_EDGE_MASK,
          WebkitMaskImage: BACKGROUND_EDGE_MASK,
        }}
      />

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
