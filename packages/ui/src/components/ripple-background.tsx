"use client";

import * as React from "react";

import {
  createColorReader,
  detectDarkTheme,
  resolveThemeColor,
  type ColorReader,
  type LinearRgb,
} from "../lib/background-theme";
import {
  BACKGROUND_EDGE_MASK,
  BACKGROUND_SAFE_SCRIM,
  clamp,
  matchesFinePointer,
  watchFinePointer,
  watchTheme,
} from "../lib/background-runtime";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  createFullscreenRenderer,
  watchWebGLContext,
  type FullscreenRenderer,
} from "./background-webgl";

/**
 * RippleBackground — pointer and click ripples that displace a quiet line or
 * dot pattern.
 *
 * Each pointer move or press spawns a bounded ripple with a decaying radial
 * wavefront. The fragment shader offsets pattern coordinates by that wave,
 * so hairlines or dots bend around the gesture and settle back rather than
 * drawing rings of water. Ripples are kept in a ref-backed pool; the
 * animation frame loop stops as soon as every ripple has decayed.
 *
 * When WebGL is unavailable or reduced motion is requested, the same
 * pattern renders as a static CSS layer. The canvas pauses off-screen and
 * when the tab is hidden, caps DPR at 2 and updates theme colours without
 * remounting.
 */

export interface RippleBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Underlying pattern displaced by the ripples. Defaults to `"lines"`. */
  pattern?: "lines" | "dots";
  /** Ripple decay strength, clamped to 0.1–3. Higher settles faster. Defaults to 1. */
  damping?: number;
  /** Wavefront expansion speed, clamped to 0–3. Defaults to 1. */
  waveSpeed?: number;
  /** Maximum live ripples kept in the pool, clamped to 1–12. Defaults to 8. */
  maxRipples?: number;
  /**
   * Pattern ink colour. Accepts any CSS colour, `var(--token)` or
   * `light-dark()`. Defaults to `--foreground`.
   */
  color?: string;
  /**
   * Surface colour behind the pattern. Accepts any CSS colour,
   * `var(--token)` or `light-dark()`. Defaults to `--background`.
   */
  backgroundColor?: string;
  /**
   * Respond to pointer movement and presses with ripples. Coarse pointers
   * only produce ripples on press, never on move. Defaults to true.
   */
  enableMouseInteraction?: boolean;
  /** Freeze the pattern and ignore new ripples. */
  disableAnimation?: boolean;
  /**
   * Wash the center with a soft radial scrim so copy stays readable.
   * Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the pattern in a z-10 layer. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

const MAX_POOL = 12;
const PATTERN_SPACING = 26;
const PATTERN_UNIT_HEIGHT = 540;
const RIPPLE_SPEED = 210;
const RIPPLE_LIFETIME = 5.5;

interface Ripple {
  x: number;
  y: number;
  age: number;
  strength: number;
}

const FRAGMENT_BODY = /* glsl */ `
uniform vec2 uResolution;
uniform vec3 uColorBackground;
uniform vec3 uColorInk;
uniform float uPattern;
uniform float uRippleCount;
uniform vec4 uRipples[12];

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = clamp(c, 0.0, 1.0);
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

vec4 render(vec2 fragCoord) {
  vec2 resolution = max(uResolution, vec2(1.0));
  vec2 p = (fragCoord / resolution.y) * ${PATTERN_UNIT_HEIGHT.toFixed(1)};

  vec2 displacement = vec2(0.0);
  float crest = 0.0;

  for (int i = 0; i < 12; i++) {
    if (float(i) < uRippleCount) {
      vec4 ripple = uRipples[i];
      vec2 delta = p - ripple.xy;
      float distanceToCenter = length(delta);
      float front = distanceToCenter - ripple.z;
      float envelope = exp(-front * front * 0.0011);
      float wave = sin(front * 0.16) * envelope * ripple.w;
      vec2 direction = delta / max(distanceToCenter, 0.0001);
      displacement += direction * wave * 17.0;
      crest += max(0.0, wave);
    }
  }

  vec2 q = p + displacement;
  float coverage = 0.0;

  if (uPattern < 0.5) {
    float lineDistance = abs(fract(q.y / ${PATTERN_SPACING.toFixed(1)} + 0.5) - 0.5) * ${PATTERN_SPACING.toFixed(1)};
    coverage = 1.0 - smoothstep(0.45, 1.45, lineDistance);
  } else {
    vec2 cell = fract(q / ${PATTERN_SPACING.toFixed(1)}) - 0.5;
    float dotDistance = length(cell) * ${PATTERN_SPACING.toFixed(1)};
    coverage = 1.0 - smoothstep(1.8, 2.9, dotDistance);
  }

  float emphasis = smoothstep(0.15, 0.9, crest);
  float opacity = coverage * (0.42 + 0.32 * emphasis);
  vec3 color = mix(uColorBackground, uColorInk, clamp(opacity, 0.0, 0.92));
  return vec4(linearToSrgb(color), 1.0);
}
`;

const UNIFORM_NAMES = [
  "uResolution",
  "uColorBackground",
  "uColorInk",
  "uPattern",
  "uRippleCount",
  "uRipples[0]",
] as const;

function fallbackStyle(
  pattern: "lines" | "dots",
  color: string,
  backgroundColor: string
): React.CSSProperties {
  const ink = `color-mix(in srgb, ${color} 46%, transparent)`;

  return {
    backgroundColor,
    backgroundImage:
      pattern === "dots"
        ? `radial-gradient(circle, ${ink} 1.3px, transparent 1.6px)`
        : `repeating-linear-gradient(to bottom, ${ink} 0, ${ink} 1px, transparent 1px, transparent ${PATTERN_SPACING}px)`,
    backgroundSize:
      pattern === "dots"
        ? `${PATTERN_SPACING}px ${PATTERN_SPACING}px`
        : `100% ${PATTERN_SPACING}px`,
    maskImage: BACKGROUND_EDGE_MASK,
    WebkitMaskImage: BACKGROUND_EDGE_MASK,
  };
}

interface ResolvedRippleColors {
  background: LinearRgb;
  ink: LinearRgb;
}

function resolveColors(
  root: HTMLElement,
  reader: ColorReader,
  backgroundColor: string,
  color: string
): ResolvedRippleColors {
  const isDark = detectDarkTheme(root, reader, backgroundColor);

  return {
    background: resolveThemeColor(
      reader,
      backgroundColor,
      isDark ? "#0a0a0b" : "#ffffff"
    ).linear,
    ink: resolveThemeColor(
      reader,
      color,
      isDark ? "#f7f7f8" : "#0a0a0b"
    ).linear,
  };
}

export const RippleBackground = React.forwardRef<
  HTMLDivElement,
  RippleBackgroundProps
>(function RippleBackground(
  {
    pattern = "lines",
    damping = 1,
    waveSpeed = 1,
    maxRipples = 8,
    color = "var(--foreground, #0a0a0b)",
    backgroundColor = "var(--background, #ffffff)",
    enableMouseInteraction = true,
    disableAnimation = false,
    contentSafe = true,
    className,
    children,
    ...props
  },
  ref
) {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = React.useRef<HTMLDivElement | null>(null);

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref]
  );

  const safePattern = pattern === "dots" ? "dots" : "lines";
  const safeDamping = clamp(damping, 0.1, 3);
  const safeWaveSpeed = clamp(waveSpeed, 0, 3);
  const safeMaxRipples = Math.round(clamp(maxRipples, 1, MAX_POOL));
  const animateRule = !reducedMotion && !disableAnimation;
  const fallbackCss = fallbackStyle(safePattern, color, backgroundColor);

  React.useEffect(() => {
    if (!animateRule) return;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const fallback = fallbackRef.current;
    const pointerTarget: HTMLElement = root.parentElement ?? root;
    const reader = createColorReader(root);
    let resolved = resolveColors(root, reader, backgroundColor, color);

    let renderer: FullscreenRenderer | null = null;
    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let lastTimestamp = 0;
    let finePointer = matchesFinePointer();
    let lastSpawnTime = -Infinity;
    let lastSpawnX = -Infinity;
    let lastSpawnY = -Infinity;

    const ripples: Ripple[] = new Array(MAX_POOL);
    const rippleData = new Float32Array(MAX_POOL * 4);
    let rippleCount = 0;

    const setWebglActive = (active: boolean) => {
      if (fallback) fallback.style.visibility = active ? "hidden" : "visible";
      canvas.style.visibility = active ? "visible" : "hidden";
    };

    const packRipples = () => {
      for (let index = 0; index < MAX_POOL; index += 1) {
        const ripple = index < rippleCount ? ripples[index] : null;
        const offset = index * 4;
        if (!ripple) {
          rippleData[offset] = 0;
          rippleData[offset + 1] = 0;
          rippleData[offset + 2] = 0;
          rippleData[offset + 3] = 0;
          continue;
        }

        const radius = ripple.age * RIPPLE_SPEED * safeWaveSpeed;
        const fade =
          Math.min(1, Math.max(0, (RIPPLE_LIFETIME - ripple.age) / 0.65));
        const amplitude =
          ripple.strength * Math.exp(-ripple.age * safeDamping * 1.15) * fade;

        rippleData[offset] = ripple.x;
        rippleData[offset + 1] = ripple.y;
        rippleData[offset + 2] = radius;
        rippleData[offset + 3] = amplitude;
      }
    };

    const uploadFrame = () => {
      if (!renderer) return;
      packRipples();
      renderer.setUniform3f(
        "uColorBackground",
        resolved.background[0],
        resolved.background[1],
        resolved.background[2]
      );
      renderer.setUniform3f("uColorInk", resolved.ink[0], resolved.ink[1], resolved.ink[2]);
      renderer.setUniform1f("uPattern", safePattern === "dots" ? 1 : 0);
      renderer.setUniform1f("uRippleCount", rippleCount);
      renderer.setUniform4fv("uRipples[0]", rippleData);
      renderer.draw();
    };

    const canRun = () =>
      Boolean(renderer) && animateRule && visible && !document.hidden;

    const stopLoop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const updateRipples = (delta: number) => {
      let writeIndex = 0;

      for (let index = 0; index < rippleCount; index += 1) {
        const ripple = ripples[index];
        ripple.age += delta;
        const radius = ripple.age * RIPPLE_SPEED * safeWaveSpeed;
        const amplitude =
          ripple.strength * Math.exp(-ripple.age * safeDamping * 1.15);

        if (
          ripple.age < RIPPLE_LIFETIME &&
          radius < 1100 &&
          amplitude > 0.015
        ) {
          ripples[writeIndex] = ripple;
          writeIndex += 1;
        }
      }

      rippleCount = writeIndex;
    };

    const tick = (now: number) => {
      if (!running) return;
      if (!canRun()) {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) lastTimestamp = now;
      const delta = Math.min(Math.max((now - lastTimestamp) / 1000, 0), 0.05);
      lastTimestamp = now;

      updateRipples(delta);
      uploadFrame();

      if (rippleCount === 0) {
        stopLoop();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || !canRun() || rippleCount === 0) return;
      running = true;
      lastTimestamp = 0;
      raf = requestAnimationFrame(tick);
    };

    const resizeRenderer = () => {
      if (!renderer) return;
      const rect = root.getBoundingClientRect();
      const width = Math.max(1, root.clientWidth || rect.width);
      const height = Math.max(1, root.clientHeight || rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.resize(width, height, dpr, 1);
    };

    const handleResize = () => {
      if (!renderer) return;
      resizeRenderer();
      uploadFrame();
    };

    const handleThemeChange = () => {
      if (disposed) return;
      resolved = resolveColors(root, reader, backgroundColor, color);
      uploadFrame();
    };

    const interactive = () =>
      enableMouseInteraction && animateRule && finePointer;

    const syncPointerMode = () => {
      finePointer = matchesFinePointer();
    };

    const pointFromEvent = (event: PointerEvent): { x: number; y: number } | null => {
      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      return {
        x: ((event.clientX - rect.left) / rect.height) * PATTERN_UNIT_HEIGHT,
        y:
          (1 - (event.clientY - rect.top) / rect.height) * PATTERN_UNIT_HEIGHT,
      };
    };

    const addRipple = (x: number, y: number, strength: number) => {
      if (rippleCount >= safeMaxRipples) {
        ripples.splice(0, rippleCount - safeMaxRipples + 1);
        rippleCount = safeMaxRipples - 1;
      }
      ripples[rippleCount] = { x, y, age: 0, strength };
      rippleCount += 1;
      if (!running) startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!interactive() || event.pointerType === "touch") return;

      const point = pointFromEvent(event);
      if (!point) return;

      const now = performance.now();
      const distance = Math.hypot(point.x - lastSpawnX, point.y - lastSpawnY);
      if (
        now - lastSpawnTime < 70 &&
        distance < PATTERN_SPACING
      ) {
        return;
      }

      lastSpawnTime = now;
      lastSpawnX = point.x;
      lastSpawnY = point.y;
      addRipple(point.x, point.y, 0.48);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!enableMouseInteraction || !animateRule) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const point = pointFromEvent(event);
      if (!point) return;

      lastSpawnTime = performance.now();
      lastSpawnX = point.x;
      lastSpawnY = point.y;
      addRipple(point.x, point.y, 1);
    };

    const onPointerLeave = () => {
      lastSpawnX = -Infinity;
      lastSpawnY = -Infinity;
      lastSpawnTime = -Infinity;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (rippleCount > 0) startLoop();
    };

    const initRenderer = () => {
      if (disposed) return;
      renderer?.dispose();
      renderer = null;
      stopLoop();

      const created = createFullscreenRenderer(canvas, {
        fragmentBody: FRAGMENT_BODY,
        uniformNames: UNIFORM_NAMES,
      });
      if (!created) {
        setWebglActive(false);
        return;
      }

      renderer = created;
      resizeRenderer();
      uploadFrame();
      setWebglActive(true);
      if (rippleCount > 0) startLoop();
    };

    const stopContextWatch = watchWebGLContext(canvas, {
      onLost: () => {
        stopLoop();
        if (renderer) {
          renderer.dispose();
          renderer = null;
        }
        rippleCount = 0;
        setWebglActive(false);
      },
      onRestored: initRenderer,
    });

    const stopThemeWatch = watchTheme(root, handleThemeChange);
    const stopPointerWatch = watchFinePointer(syncPointerMode);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(handleResize);
    resizeObserver?.observe(root);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              visible = entry ? entry.isIntersecting : true;
              if (!visible) stopLoop();
              else if (rippleCount > 0) startLoop();
            },
            { rootMargin: "120px 0px" }
          );
    intersectionObserver?.observe(root);

    const onWindowResize = () => handleResize();

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (enableMouseInteraction) {
      pointerTarget.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      pointerTarget.addEventListener("pointerdown", onPointerDown, {
        passive: true,
      });
      pointerTarget.addEventListener("pointerleave", onPointerLeave);
      pointerTarget.addEventListener("pointercancel", onPointerLeave);
    }

    initRenderer();

    return () => {
      disposed = true;
      stopLoop();
      stopContextWatch();
      stopThemeWatch();
      stopPointerWatch();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (enableMouseInteraction) {
        pointerTarget.removeEventListener("pointermove", onPointerMove);
        pointerTarget.removeEventListener("pointerdown", onPointerDown);
        pointerTarget.removeEventListener("pointerleave", onPointerLeave);
        pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      }
      renderer?.dispose();
      renderer = null;
      reader.dispose();
    };
  }, [
    animateRule,
    backgroundColor,
    color,
    enableMouseInteraction,
    safeDamping,
    safeMaxRipples,
    safePattern,
    safeWaveSpeed,
  ]);

  return (
    <div
      ref={setRef}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={fallbackRef}
        aria-hidden="true"
        data-ripple-fallback=""
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={fallbackCss}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ visibility: "hidden" }}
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
