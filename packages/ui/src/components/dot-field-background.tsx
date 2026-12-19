"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

/**
 * DotFieldBackground — an interactive dot grid with a local vortex field.
 *
 * A static dot grid is painted on canvas. When a fine pointer moves across the
 * surface, nearby dots grow short accent-coloured needles that lean into the
 * pointer's movement, swirl around it and settle back with inertia. The field
 * is speed-sensitive and fades to rest when the pointer stops, which lets the
 * animation loop stop completely instead of idling at 60fps.
 *
 * The canvas is decorative (`aria-hidden`), `pointer-events-none` and masked
 * at the edges. Pass `children` to render content above the field, or use it
 * as an absolute background layer behind a section's own content.
 *
 * Respects `prefers-reduced-motion` and coarse pointers: both render the
 * static dot grid only. Colours default to theme tokens (`var(--faint)` and
 * `var(--accent)`) and are re-read when the theme changes.
 */

export interface DotFieldBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Grid spacing in CSS pixels. Clamped to 12–64. */
  spacing?: number;
  /** Dot diameter in CSS pixels. Clamped to 0.5–6. */
  dotSize?: number;
  /** Dot colour. Accepts a CSS colour or a `var(--token)` reference. */
  dotColor?: string;
  /** Needle colour. Accepts a CSS colour or a `var(--token)` reference. */
  accentColor?: string;
  /** Pointer influence radius in CSS pixels. Clamped to 40–480. */
  radius?: number;
  /** Maximum needle length in CSS pixels. Clamped to 4–24. */
  needleLength?: number;
  /** Field strength multiplier. Clamped to 0–2. */
  strength?: number;
  /** Inertia lerp for pointer and needle state. Clamped to 0.12–0.18. */
  ease?: number;
  /** Vortex swirl blend around the pointer. Clamped to 0–2. */
  swirl?: number;
  /** Optional content rendered above the field. */
  children?: React.ReactNode;
}

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

const TAU = Math.PI * 2;
const EDGE_MASK =
  "radial-gradient(ellipse 72% 62% at 50% 45%, black 38%, transparent 100%)";

function resolveColor(
  value: string,
  styles: CSSStyleDeclaration,
): string {
  const input = value.trim() || "currentColor";
  const match = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(input);

  if (!match) {
    return input === "currentColor" ? styles.color : input;
  }

  const token = styles.getPropertyValue(match[1]).trim();

  if (token) {
    return token === "currentColor" ? styles.color : token;
  }

  const fallback = match[2]?.trim();
  if (fallback) {
    return resolveColor(fallback, styles);
  }

  return styles.color
}

export const DotFieldBackground = React.forwardRef<
  HTMLDivElement,
  DotFieldBackgroundProps
>(function DotFieldBackground(
  {
    spacing = 24,
    dotSize = 2,
    dotColor = "var(--faint, currentColor)",
    accentColor = "var(--accent, currentColor)",
    radius = 160,
    needleLength = 12,
    strength = 1,
    ease = 0.16,
    swirl = 0.6,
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

  const safeSpacing = clamp(spacing, 12, 64);
  const safeDotSize = clamp(dotSize, 0.5, 6);
  const safeRadius = clamp(radius, 40, 480);
  const safeNeedleLength = clamp(needleLength, 4, 24);
  const safeStrength = clamp(strength, 0, 2);
  const safeEase = clamp(ease, 0.12, 0.18);
  const safeSwirl = clamp(swirl, 0, 2);

  React.useEffect(() => {
    const rootNode = rootRef.current;
    const canvasNode = canvasRef.current;
    if (!rootNode || !canvasNode) return;

    const ctx = canvasNode.getContext("2d");
    if (!ctx) return;

    const root: HTMLDivElement = rootNode;
    const canvas: HTMLCanvasElement = canvasNode;
    const context: CanvasRenderingContext2D = ctx;
    const pointerTarget: HTMLElement = root.parentElement ?? root;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let offsetX = 0;
    let offsetY = 0;
    let needleX = new Float32Array(0);
    let needleY = new Float32Array(0);
    let gridCanvas: HTMLCanvasElement | null = null;

    let dotColorResolved = "currentColor";
    let accentColorResolved = "currentColor";

    let running = false;
    let frame = 0;
    let visible = true;
    let interactive = false;
    let dirty = false;

    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;

    let energy = 0;
    let rawSpeed = 0;
    let lastMoveAt = 0;
    let lastEventX = 0;
    let lastEventY = 0;
    let lastEventAt = 0;

    function readColors() {
      const styles = getComputedStyle(root);
      dotColorResolved = resolveColor(dotColor, styles);
      accentColorResolved = resolveColor(accentColor, styles);
    }

    function buildGrid() {
      if (!gridCanvas) return;

      const gridContext = gridCanvas.getContext("2d");
      if (!gridContext) return;

      gridContext.setTransform(1, 0, 0, 1, 0, 0);
      gridContext.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
      gridContext.setTransform(dpr, 0, 0, dpr, 0, 0);

      const dotRadius = safeDotSize / 2;
      gridContext.fillStyle = dotColorResolved;
      gridContext.globalAlpha = 0.55;
      gridContext.beginPath();

      for (let row = 0; row < rows; row += 1) {
        const y = offsetY + row * safeSpacing;
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * safeSpacing;
          gridContext.moveTo(x + dotRadius, y);
          gridContext.arc(x, y, dotRadius, 0, TAU);
        }
      }

      gridContext.fill();
      gridContext.globalAlpha = 1;
    }

    function compositeDots() {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);

      if (gridCanvas) {
        context.drawImage(gridCanvas, 0, 0);
        return;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dotRadius = safeDotSize / 2;
      context.fillStyle = dotColorResolved;
      context.globalAlpha = 0.55;
      context.beginPath();

      for (let row = 0; row < rows; row += 1) {
        const y = offsetY + row * safeSpacing;
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * safeSpacing;
          context.moveTo(x + dotRadius, y);
          context.arc(x, y, dotRadius, 0, TAU);
        }
      }

      context.fill();
      context.globalAlpha = 1;
    }

    function paintStatic() {
      if (width === 0 || height === 0) return;

      compositeDots();
    }

    function paintFrame(now: number) {
      if (width === 0 || height === 0) return true;

      if (pointerActive) {
        pointerX += (targetX - pointerX) * safeEase;
        pointerY += (targetY - pointerY) * safeEase;
      }

      const idle =
        !pointerActive || now - lastMoveAt > 90;
      const targetEnergy = idle ? 0 : clamp(rawSpeed, 0, 1);
      energy += (targetEnergy - energy) * 0.1;
      if (energy < 0.0005 && targetEnergy === 0) energy = 0;

      rawSpeed *= 0.9;

      const velocityX = pointerX - prevPointerX;
      const velocityY = pointerY - prevPointerY;
      const speed = Math.hypot(velocityX, velocityY);
      const invSpeed = speed > 0.0001 ? 1 / speed : 0;
      const velocityNormX = velocityX * invSpeed;
      const velocityNormY = velocityY * invSpeed;
      prevPointerX = pointerX;
      prevPointerY = pointerY;

      const amplitude = safeStrength * energy;
      const radiusSq = safeRadius * safeRadius;
      let maxState = 0;

      for (let row = 0; row < rows; row += 1) {
        const y = offsetY + row * safeSpacing;
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * safeSpacing;
          const index = row * cols + col;
          let nextX = 0;
          let nextY = 0;

          if (pointerActive && amplitude > 0.0001) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distanceSq = dx * dx + dy * dy;

            if (distanceSq < radiusSq) {
              const distance = Math.sqrt(distanceSq);
              const t = 1 - distance / safeRadius;
              const falloff = t * t * (3 - 2 * t);
              const invDistance = distance > 0.001 ? 1 / distance : 0;
              const nx = distance > 0.001 ? dx * invDistance : 1;
              const ny = distance > 0.001 ? dy * invDistance : 0;

              const fieldX =
                -ny * safeSwirl + velocityNormX * 0.9 + nx * 0.18;
              const fieldY =
                nx * safeSwirl + velocityNormY * 0.9 + ny * 0.18;
              const fieldLength = Math.hypot(fieldX, fieldY) || 1;
              const length =
                safeNeedleLength * falloff * amplitude;

              nextX = (fieldX / fieldLength) * length;
              nextY = (fieldY / fieldLength) * length;
            }
          }

          let stateX = needleX[index] + (nextX - needleX[index]) * safeEase;
          let stateY = needleY[index] + (nextY - needleY[index]) * safeEase;
          if (Math.abs(stateX) < 0.01) stateX = 0;
          if (Math.abs(stateY) < 0.01) stateY = 0;
          needleX[index] = stateX;
          needleY[index] = stateY;

          const magnitude = Math.max(Math.abs(stateX), Math.abs(stateY));
          if (magnitude > maxState) maxState = magnitude;
        }
      }

      compositeDots();
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (maxState > 0.02) {
        context.strokeStyle = accentColorResolved;
        context.lineWidth = 1;
        context.lineCap = "round";
        context.globalAlpha = 0.85;
        context.beginPath();

        for (let row = 0; row < rows; row += 1) {
          const y = offsetY + row * safeSpacing;
          for (let col = 0; col < cols; col += 1) {
            const index = row * cols + col;
            const stateX = needleX[index];
            const stateY = needleY[index];

            if (stateX * stateX + stateY * stateY > 0.01) {
              const x = offsetX + col * safeSpacing;
              context.moveTo(x, y);
              context.lineTo(x + stateX, y + stateY);
            }
          }
        }

        context.stroke();
      }

      context.globalAlpha = 1;

      const pointerSettled =
        Math.abs(targetX - pointerX) < 0.05 &&
        Math.abs(targetY - pointerY) < 0.05;
      const settled = maxState < 0.05 && energy < 0.002 && pointerSettled;

      if (settled) {
        pointerX = targetX;
        pointerY = targetY;
        prevPointerX = pointerX;
        prevPointerY = pointerY;
        needleX.fill(0);
        needleY.fill(0);
      }

      return settled;
    }

    function canAnimate() {
      if (!interactive || !visible) return false;
      if (typeof document === "undefined") return true;
      return !document.hidden;
    }

    function loop(now: number) {
      if (!running) return;

      if (!canAnimate()) {
        stop();
        return;
      }

      const settled = paintFrame(now);
      if (settled) {
        running = false;
        frame = 0;
        dirty = false;
        energy = 0;
        rawSpeed = 0;
        paintStatic();
        return;
      }

      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (running || !canAnimate()) return;

      running = true;
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function resize() {
      const rect = root.getBoundingClientRect();

      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      cols = Math.max(1, Math.round(width / safeSpacing));
      rows = Math.max(1, Math.round(height / safeSpacing));
      offsetX = (width - (cols - 1) * safeSpacing) / 2;
      offsetY = (height - (rows - 1) * safeSpacing) / 2;
      needleX = new Float32Array(cols * rows);
      needleY = new Float32Array(cols * rows);

      if (!gridCanvas) {
        gridCanvas = document.createElement("canvas");
      }
      gridCanvas.width = canvas.width;
      gridCanvas.height = canvas.height;

      readColors();
      buildGrid();
      paintStatic();

      if (dirty && interactive) start();
    }

    function onPointerMove(event: PointerEvent) {
      if (!interactive || event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const now = performance.now();

      if (pointerActive) {
        const dt = Math.max(8, now - lastEventAt);
        const moved = Math.hypot(x - lastEventX, y - lastEventY);
        const speed = (moved / dt) * 1000;
        rawSpeed = Math.max(rawSpeed, clamp(speed / 900, 0, 1));
      } else {
        pointerX = x;
        pointerY = y;
        prevPointerX = x;
        prevPointerY = y;
        pointerActive = true;
        rawSpeed = 0.55;
      }

      targetX = x;
      targetY = y;
      lastEventX = x;
      lastEventY = y;
      lastEventAt = now;
      lastMoveAt = now;
      dirty = true;

      start();
    }

    function onPointerLeave() {
      if (!pointerActive) return;

      pointerActive = false;
      rawSpeed = 0;
      lastMoveAt = performance.now();
      dirty = true;
      start();
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stop();
      } else if (interactive && dirty) {
        start();
      }
    }

    function syncInteractivity() {
      const fine = finePointerQuery ? finePointerQuery.matches : true;
      interactive = !reducedMotion && fine;

      if (!interactive) {
        stop();
        pointerActive = false;
        energy = 0;
        rawSpeed = 0;
        dirty = false;
        needleX.fill(0);
        needleY.fill(0);
        paintStatic();
      }
    }

    const finePointerQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(pointer: fine)")
        : null;

    const onFinePointerChange = () => {
      syncInteractivity();
    };

    if (finePointerQuery?.addEventListener) {
      finePointerQuery.addEventListener("change", onFinePointerChange);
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
              } else if (interactive && dirty) {
                start();
              }
            },
            { rootMargin: "120px 0px" },
          );
    intersectionObserver?.observe(root);

    const themeObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            readColors();
            buildGrid();
            if (!running) paintStatic();
          });

    if (themeObserver) {
      const targets = [document.documentElement, root.parentElement, root];
      for (const target of targets) {
        if (!target) continue;
        themeObserver.observe(target, {
          attributes: true,
          attributeFilter: ["class", "style", "data-theme"],
        });
      }
    }

    const colorSchemeQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    const onColorSchemeChange = () => {
      readColors();
      buildGrid();
      if (!running) paintStatic();
    };
    if (colorSchemeQuery?.addEventListener) {
      colorSchemeQuery.addEventListener("change", onColorSchemeChange);
    }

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
      themeObserver?.disconnect();
      if (finePointerQuery?.removeEventListener) {
        finePointerQuery.removeEventListener("change", onFinePointerChange);
      }
      if (colorSchemeQuery?.removeEventListener) {
        colorSchemeQuery.removeEventListener("change", onColorSchemeChange);
      }
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [
    reducedMotion,
    safeSpacing,
    safeDotSize,
    safeRadius,
    safeNeedleLength,
    safeStrength,
    safeEase,
    safeSwirl,
    dotColor,
    accentColor,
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
          maskImage: EDGE_MASK,
          WebkitMaskImage: EDGE_MASK,
        }}
      />

      {children != null ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
});
