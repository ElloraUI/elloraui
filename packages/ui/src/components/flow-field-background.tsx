"use client";

import * as React from "react";

import {
  BACKGROUND_EDGE_MASK,
  BACKGROUND_SAFE_SCRIM,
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
 * FlowFieldBackground — a dense field of thin particles following a smooth
 * curl-noise flow.
 *
 * Velocities are sampled from a curl field built on a coarse grid and
 * bilinearly interpolated per particle, so a couple of thousand strands drift
 * coherently on a single `requestAnimationFrame` loop. Trails fade by erasing
 * a fraction of the canvas each frame, leaving a transparent decorative layer
 * that sits over any section background. A fine pointer bends nearby flow into
 * a gentle vortex and repulsion; coarse pointers never interact.
 *
 * Particle counts drop automatically on narrow screens or low-end devices.
 * `prefers-reduced-motion` and `disableAnimation` render one composed static
 * flow frame instead of starting the loop.
 */

export interface FlowFieldBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Number of particles, clamped to 100–5000. Defaults to 2000. */
  particleCount?: number;
  /** Motion speed multiplier, clamped to 0–3. Defaults to 1. */
  speed?: number;
  /** Spatial noise frequency multiplier, clamped to 0.1–4. Defaults to 1. */
  noiseScale?: number;
  /** Trail persistence in frames, clamped to 2–48. Defaults to 18. */
  trailLength?: number;
  /**
   * Particle colour. Accepts any CSS colour, `var(--token)` or
   * `light-dark()`. Defaults to a theme-aware blue.
   */
  color?: string;
  /** Particle mark width in CSS pixels, clamped to 0.5–3. Defaults to 1. */
  lineWidth?: number;
  /**
   * Let a fine pointer bend the field with a soft vortex and repulsion.
   * Coarse pointers are always ignored. Defaults to true.
   */
  enableMouseInteraction?: boolean;
  /** Freeze the field on one composed static frame. */
  disableAnimation?: boolean;
  /**
   * Wash the center with a soft radial scrim so copy stays readable.
   * Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the field in a z-10 layer. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

const CELL = 56;
const NOISE_STEP = 0.045;
const POINTER_RADIUS = 190;
const POINTER_RADIUS_SQ = POINTER_RADIUS * POINTER_RADIUS;

function createRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const FlowFieldBackground = React.forwardRef<
  HTMLDivElement,
  FlowFieldBackgroundProps
>(function FlowFieldBackground(
  {
    particleCount = 2000,
    speed = 1,
    noiseScale = 1,
    trailLength = 18,
    color = "light-dark(#2563eb, #60a5fa)",
    lineWidth = 1,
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

  const safeCount = clamp(Math.round(particleCount), 100, 5000);
  const safeSpeed = clamp(speed, 0, 3);
  const safeNoiseScale = clamp(noiseScale, 0.1, 4);
  const safeTrailLength = clamp(trailLength, 2, 48);
  const safeLineWidth = clamp(lineWidth, 0.5, 3);
  const animateRule = !reducedMotion && !disableAnimation && safeSpeed > 0;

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
    const random = createRandom(0x51f15e);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let gridCols = 2;
    let gridRows = 2;
    let flowX = new Float32Array(4);
    let flowY = new Float32Array(4);
    let count = 0;
    let posX = new Float32Array(0);
    let posY = new Float32Array(0);
    let age = new Float32Array(0);
    let life = new Float32Array(0);

    let colorResolved = "currentColor";
    let time = 0;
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

    let sampleX = 0;
    let sampleY = 0;

    function desiredCount() {
      let next = safeCount;

      if (typeof window !== "undefined") {
        const coarse =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(pointer: coarse)").matches;
        const narrow =
          window.innerWidth < 768 || window.innerHeight < 560;
        const nav =
          typeof navigator === "undefined"
            ? undefined
            : (navigator as Navigator & {
                deviceMemory?: number;
              });
        const lowEnd =
          (typeof nav?.hardwareConcurrency === "number" &&
            nav.hardwareConcurrency > 0 &&
            nav.hardwareConcurrency <= 4) ||
          (typeof nav?.deviceMemory === "number" && nav.deviceMemory <= 4);

        if (coarse || narrow || lowEnd) next = Math.round(next * 0.5);
      }

      return Math.max(80, next);
    }

    function readColor() {
      colorResolved = resolveCssColor(root, color);
    }

    function psi(nx: number, ny: number, t: number): number {
      const driftX = t * 0.085;
      const driftY = -t * 0.05;

      return (
        simplex2(nx + driftX, ny + driftY) +
        0.5 *
          simplex2(
            nx * 1.85 - driftY * 0.7 + 5.2,
            ny * 1.85 + driftX * 0.7 - 3.1,
          )
      );
    }

    function buildFlow(t: number) {
      const freq = 0.0019 * safeNoiseScale;

      for (let row = 0; row < gridRows; row += 1) {
        const ny = row * CELL * freq;

        for (let col = 0; col < gridCols; col += 1) {
          const nx = col * CELL * freq;
          const f0 = psi(nx, ny, t);
          const fx = psi(nx + NOISE_STEP, ny, t);
          const fy = psi(nx, ny + NOISE_STEP, t);

          const dx = (fx - f0) / NOISE_STEP;
          const dy = (fy - f0) / NOISE_STEP;

          // 2D curl of the scalar field: (dψ/dy, -dψ/dx).
          let vx = dy;
          let vy = -dx;
          const length = Math.hypot(vx, vy) || 1;
          vx /= length;
          vy /= length;

          const index = row * gridCols + col;
          flowX[index] = vx;
          flowY[index] = vy;
        }
      }
    }

    function sampleFlow(x: number, y: number) {
      let gx = x / CELL;
      let gy = y / CELL;

      if (gx < 0) gx = 0;
      else if (gx > gridCols - 1.001) gx = gridCols - 1.001;

      if (gy < 0) gy = 0;
      else if (gy > gridRows - 1.001) gy = gridRows - 1.001;

      const col = Math.floor(gx);
      const row = Math.floor(gy);
      const tx = gx - col;
      const ty = gy - row;

      const i00 = row * gridCols + col;
      const i10 = i00 + 1;
      const i01 = i00 + gridCols;
      const i11 = i01 + 1;

      const topX = flowX[i00] + (flowX[i10] - flowX[i00]) * tx;
      const bottomX = flowX[i01] + (flowX[i11] - flowX[i01]) * tx;
      const topY = flowY[i00] + (flowY[i10] - flowY[i00]) * tx;
      const bottomY = flowY[i01] + (flowY[i11] - flowY[i01]) * tx;

      sampleX = topX + (bottomX - topX) * ty;
      sampleY = topY + (bottomY - topY) * ty;
    }

    function seedParticles() {
      count = desiredCount();
      posX = new Float32Array(count);
      posY = new Float32Array(count);
      age = new Float32Array(count);
      life = new Float32Array(count);

      for (let i = 0; i < count; i += 1) {
        posX[i] = random() * width;
        posY[i] = random() * height;
        life[i] = 4 + random() * 8;
        age[i] = random() * life[i];
      }
    }

    function clearCanvas() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    function step(t: number, dtSec: number) {
      buildFlow(t);

      const fade = Math.exp(-1 / Math.max(1, safeTrailLength));
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0, 0, 0, ${(1 - fade).toFixed(4)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      const ease = 1 - Math.exp(-dtSec * 8);
      pointerStrength +=
        ((pointerActive && interactive ? 1 : 0) - pointerStrength) * ease;
      pointerX += (targetPointerX - pointerX) * ease;
      pointerY += (targetPointerY - pointerY) * ease;

      const speedPx = 58 * safeSpeed;
      const halfWidth = safeLineWidth / 2;

      ctx.beginPath();

      for (let i = 0; i < count; i += 1) {
        age[i] += dtSec;

        if (
          age[i] >= life[i] ||
          posX[i] < -32 ||
          posX[i] > width + 32 ||
          posY[i] < -32 ||
          posY[i] > height + 32
        ) {
          posX[i] = random() * width;
          posY[i] = random() * height;
          life[i] = 4 + random() * 8;
          age[i] = 0;
          continue;
        }

        const x = posX[i];
        const y = posY[i];
        sampleFlow(x, y);
        let vx = sampleX;
        let vy = sampleY;

        if (pointerStrength > 0.001) {
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distanceSq = dx * dx + dy * dy;

          if (distanceSq < POINTER_RADIUS_SQ) {
            const distance = Math.sqrt(distanceSq) || 0.0001;
            const falloff = 1 - distance / POINTER_RADIUS;
            const influence =
              falloff * falloff * (3 - 2 * falloff) * pointerStrength;
            const nx = dx / distance;
            const ny = dy / distance;

            vx =
              vx * (1 - influence * 0.6) +
              (-ny * 0.95 + nx * 0.65) * influence;
            vy =
              vy * (1 - influence * 0.6) +
              (nx * 0.95 + ny * 0.65) * influence;
          }
        }

        const nextX = x + vx * speedPx * dtSec;
        const nextY = y + vy * speedPx * dtSec;
        posX[i] = nextX;
        posY[i] = nextY;

        // Draw each particle as a tiny direction-aligned quad filled in one
        // batch. Filled quads rasterise dramatically faster than a stroke
        // path with round caps, while the fading pass builds the trails.
        const speed = Math.hypot(vx, vy) || 1;
        const ux = vx / speed;
        const uy = vy / speed;
        const segment = Math.max(
          safeLineWidth * 1.7,
          Math.hypot(nextX - x, nextY - y),
        );
        const tipX = x + ux * segment;
        const tipY = y + uy * segment;
        const offsetX = -uy * halfWidth;
        const offsetY = ux * halfWidth;

        ctx.moveTo(x + offsetX, y + offsetY);
        ctx.lineTo(tipX + offsetX, tipY + offsetY);
        ctx.lineTo(tipX - offsetX, tipY - offsetY);
        ctx.lineTo(x - offsetX, y - offsetY);
        ctx.closePath();
      }

      ctx.globalAlpha = 0.82;
      ctx.fillStyle = colorResolved;
      ctx.fill();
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
      step(time, dtSec);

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
      clearCanvas();
      time = 0;
      pointerActive = false;
      pointerStrength = 0;
      seedParticles();

      const steps = Math.max(
        6,
        Math.min(20, Math.round(safeTrailLength * 1.05)),
      );
      const dtSec = 1 / 60;

      for (let index = 0; index < steps; index += 1) {
        step(index * dtSec * safeSpeed, dtSec);
      }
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

      gridCols = Math.max(2, Math.ceil(width / CELL) + 1);
      gridRows = Math.max(2, Math.ceil(height / CELL) + 1);
      flowX = new Float32Array(gridCols * gridRows);
      flowY = new Float32Array(gridCols * gridRows);

      clearCanvas();
      readColor();

      if (animateRule) {
        seedParticles();
        buildFlow(time);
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
      clearCanvas();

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
    color,
    enableMouseInteraction,
    safeCount,
    safeLineWidth,
    safeNoiseScale,
    safeSpeed,
    safeTrailLength,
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
