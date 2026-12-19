"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  createDitherRenderer,
  type DitherColor,
  type DitherRenderOptions,
  type DitherRenderer,
} from "./dither-background-webgl";

export type DitherBackgroundVariant = "blue" | "indigo" | "sky" | "mono";

export interface DitherBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Wave colour. Accepts a CSS colour or a `var(--token)` reference. When
   * omitted, a theme-aware palette for `variant` is used.
   */
  waveColor?: string;
  /**
   * Blue palette family used when `waveColor` is omitted. The palette adapts
   * between light and dark themes and gradually shifts on theme changes.
   */
  variant?: DitherBackgroundVariant;
  /**
   * Pointer highlight colour mixed into the field near the cursor. Accepts a
   * CSS colour or a `var(--token)` reference; defaults to a lighter tint of
   * the active palette.
   */
  highlightColor?: string;
  /**
   * Page background colour the wave field mixes over. Accepts a CSS colour or
   * a `var(--token)` reference. Defaults to the theme `--background` token.
   */
  backgroundColor?: string;
  /** Number of ordered-dither colour levels, clamped to 2–16. Defaults to 4. */
  colorNum?: number;
  /**
   * Dither cell size clamped to 2–3. The canvas renders at reduced resolution
   * (`canvas size × DPR / pixelSize`) and is upscaled with `pixelated`.
   */
  pixelSize?: number;
  /** Wave animation speed multiplier, clamped to 0–3. Defaults to 1. */
  waveSpeed?: number;
  /** Spatial noise frequency multiplier, clamped to 0.2–4. Defaults to 1. */
  waveFrequency?: number;
  /**
   * Wave contrast and amplitude multiplier, clamped to 0–2. Defaults to 1.
   */
  waveAmplitude?: number;
  /**
   * Let a fine pointer move a soft disturbance and highlight across the
   * field. Touch pointer events are always ignored.
   */
  enableMouseInteraction?: boolean;
  /**
   * Pointer influence radius as a fraction of canvas height, clamped to
   * 0.05–1.5. Defaults to 0.35.
   */
  mouseRadius?: number;
  /**
   * Freeze the field on one static frame. Useful for previews or when motion
   * should only be started intentionally.
   */
  disableAnimation?: boolean;
  /**
   * Quiet the wave field behind the centered content while keeping the edges
   * lively. Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the dithered field in a z-10 layer. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

interface VariantPalette {
  light: { wave: string; highlight: string };
  dark: { wave: string; highlight: string };
}

const PALETTES: Record<DitherBackgroundVariant, VariantPalette> = {
  blue: {
    light: { wave: "#2563eb", highlight: "#60a5fa" },
    dark: { wave: "#60a5fa", highlight: "#bfdbfe" },
  },
  indigo: {
    light: { wave: "#4f46e5", highlight: "#818cf8" },
    dark: { wave: "#818cf8", highlight: "#c7d2fe" },
  },
  sky: {
    light: { wave: "#0284c7", highlight: "#38bdf8" },
    dark: { wave: "#38bdf8", highlight: "#bae6fd" },
  },
  mono: {
    light: { wave: "#3f3f46", highlight: "#a1a1aa" },
    dark: { wave: "#d4d4d8", highlight: "#f4f4f5" },
  },
};

const EDGE_MASK =
  "radial-gradient(ellipse 86% 78% at 50% 45%, black 46%, transparent 100%)";
const STATIC_TIME = 1.6;
const OFFSCREEN_MOUSE = -10;
const LIGHT_MAX_INTENSITY = 0.85;
const DARK_MAX_INTENSITY = 0.9;

type ColorTriplet = readonly [number, number, number];

interface ColorReader {
  read(value: string): ColorTriplet | null;
  dispose(): void;
}

interface ResolvedTheme {
  isDark: boolean;
  backgroundColor: DitherColor;
  waveColor: DitherColor;
  highlightColor: DitherColor;
  backgroundCss: string;
  waveCss: string;
  highlightCss: string;
  maxIntensity: number;
}

function parseCssColor(input: string): ColorTriplet | null {
  const value = input.trim().toLowerCase();
  if (!value) return null;

  if (value === "transparent") return [0, 0, 0];
  if (value === "white") return [255, 255, 255];
  if (value === "black") return [0, 0, 0];

  const hex = /^#([0-9a-f]{3,8})$/.exec(value);
  if (hex) {
    const digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      return [
        parseInt(`${digits[0]}${digits[0]}`, 16),
        parseInt(`${digits[1]}${digits[1]}`, 16),
        parseInt(`${digits[2]}${digits[2]}`, 16),
      ];
    }

    if (digits.length === 6 || digits.length === 8) {
      return [
        parseInt(digits.slice(0, 2), 16),
        parseInt(digits.slice(2, 4), 16),
        parseInt(digits.slice(4, 6), 16),
      ];
    }

    return null;
  }

  const rgb = /^rgba?\(([^)]+)\)$/.exec(value);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length >= 3) {
      const channels = parts.slice(0, 3).map((part) => {
        const numeric = parseFloat(part);
        if (!Number.isFinite(numeric)) return NaN;
        return part.endsWith("%") ? (numeric / 100) * 255 : numeric;
      });

      if (channels.every(Number.isFinite)) {
        return [
          Math.round(clamp(channels[0], 0, 255)),
          Math.round(clamp(channels[1], 0, 255)),
          Math.round(clamp(channels[2], 0, 255)),
        ];
      }
    }
  }

  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (srgb) {
    return [
      Math.round(clamp(parseFloat(srgb[1]), 0, 1) * 255),
      Math.round(clamp(parseFloat(srgb[2]), 0, 1) * 255),
      Math.round(clamp(parseFloat(srgb[3]), 0, 1) * 255),
    ];
  }

  return null;
}

function srgbToLinear(channel: number): number {
  const value = clamp(channel / 255, 0, 1);
  return value <= 0.04045
    ? value / 12.92
    : Math.pow((value + 0.055) / 1.055, 2.4);
}

function toLinearColor(rgb: ColorTriplet): DitherColor {
  return [srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2])];
}

function toCssColor(rgb: ColorTriplet): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function createColorReader(root: HTMLElement): ColorReader {
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none";
  root.appendChild(probe);

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext("2d", { willReadFrequently: true });
  } catch {
    context = null;
  }

  const readFromCanvas = (css: string): ColorTriplet | null => {
    if (!context) return null;

    try {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = "rgb(1, 2, 3)";
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      if (data[3] === 0) return null;
      if (data[0] === 1 && data[1] === 2 && data[2] === 3) return null;
      return [data[0], data[1], data[2]];
    } catch {
      return null;
    }
  };

  const read = (input: string): ColorTriplet | null => {
    const value = input.trim();
    if (!value) return null;

    let expanded = value;
    const styles = getComputedStyle(root);
    for (let depth = 0; depth < 8; depth += 1) {
      const match =
        /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(expanded.trim());
      if (!match) break;

      const token = styles.getPropertyValue(match[1]).trim();
      const fallback = match[2]?.trim();
      if (token) {
        expanded = token;
      } else if (fallback) {
        expanded = fallback;
      } else {
        return null;
      }
    }

    const direct = parseCssColor(expanded);
    if (direct) return direct;

    // Let the browser resolve nested CSS colors (color-mix, light-dark, oklch…).
    for (const candidate of expanded === value ? [value] : [value, expanded]) {
      probe.style.color = "rgb(1, 2, 3)";
      probe.style.color = candidate;
      const computed = getComputedStyle(probe).color;
      const rejected = probe.style.color === "rgb(1, 2, 3)";
      if (rejected && candidate.trim() !== "rgb(1, 2, 3)") continue;

      const parsed = computed ? parseCssColor(computed) : null;
      if (parsed) return parsed;

      const fromCanvas = computed ? readFromCanvas(computed) : null;
      if (fromCanvas) return fromCanvas;
    }

    return null;
  };

  return {
    read,
    dispose() {
      probe.remove();
    },
  };
}

function readColorScheme(root: HTMLElement): "dark" | "light" | "" {
  const read = (node: HTMLElement) =>
    getComputedStyle(node).getPropertyValue("color-scheme").trim().toLowerCase();
  const rootScheme = read(root);
  const documentScheme = read(document.documentElement);
  const scheme =
    rootScheme && rootScheme !== "normal"
      ? rootScheme
      : documentScheme && documentScheme !== "normal"
        ? documentScheme
        : "";
  const hasDark = /\bdark\b/.test(scheme);
  const hasLight = /\blight\b/.test(scheme);

  if (hasDark && !hasLight) return "dark";
  if (hasLight && !hasDark) return "light";

  if (!scheme) return "";

  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  return prefersDark ? "dark" : "light";
}

function resolveTheme(options: {
  root: HTMLElement;
  reader: ColorReader;
  variant: DitherBackgroundVariant;
  backgroundColor: string;
  waveColor?: string;
  highlightColor?: string;
}): ResolvedTheme {
  const { root, reader, variant, backgroundColor, waveColor, highlightColor } =
    options;
  const palette = PALETTES[variant] ?? PALETTES.blue;
  const scheme = readColorScheme(root);
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  let isDark = scheme === "dark" || (scheme === "" && prefersDark);

  const backgroundRaw = backgroundColor.trim() || "var(--background, #ffffff)";
  let backgroundRgb = reader.read(backgroundRaw);
  if (!backgroundRgb) {
    backgroundRgb = parseCssColor(isDark ? "#0a0a0b" : "#ffffff")!;
  }

  if (!scheme) {
    const [r, g, b] = toLinearColor(backgroundRgb);
    isDark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.32;
  }

  const waveRaw =
    waveColor?.trim() ||
    `light-dark(${palette.light.wave}, ${palette.dark.wave})`;
  const highlightRaw =
    highlightColor?.trim() ||
    `light-dark(${palette.light.highlight}, ${palette.dark.highlight})`;

  const fallbackWave = parseCssColor(
    isDark ? palette.dark.wave : palette.light.wave
  )!;
  const fallbackHighlight = parseCssColor(
    isDark ? palette.dark.highlight : palette.light.highlight
  )!;
  const waveRgb = reader.read(waveRaw) ?? fallbackWave;
  const highlightRgb = reader.read(highlightRaw) ?? fallbackHighlight;

  return {
    isDark,
    backgroundColor: toLinearColor(backgroundRgb),
    waveColor: toLinearColor(waveRgb),
    highlightColor: toLinearColor(highlightRgb),
    backgroundCss: toCssColor(backgroundRgb),
    waveCss: toCssColor(waveRgb),
    highlightCss: toCssColor(highlightRgb),
    maxIntensity: isDark ? DARK_MAX_INTENSITY : LIGHT_MAX_INTENSITY,
  };
}

interface FallbackPaint {
  backgroundColor: string;
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
}

function fallbackPaint(
  wave: string,
  highlight: string,
  background: string,
  pixelSize: number
): FallbackPaint {
  const cell = Math.max(2, Math.round(pixelSize));
  const tile = cell * 2;

  return {
    backgroundColor: background,
    backgroundImage: [
      `repeating-conic-gradient(color-mix(in srgb, ${wave} 55%, transparent) 0% 25%, transparent 0% 50%)`,
      `repeating-conic-gradient(color-mix(in srgb, ${highlight} 34%, transparent) 0% 25%, transparent 0% 50%)`,
      `linear-gradient(135deg, transparent 16%, color-mix(in srgb, ${wave} 34%, transparent) 48%, color-mix(in srgb, ${highlight} 20%, transparent) 62%, transparent 88%)`,
    ].join(", "),
    backgroundSize: `${tile}px ${tile}px, ${tile * 2}px ${tile * 2}px, 100% 100%`,
    backgroundPosition: `0 0, ${cell}px ${cell}px, 0 0`,
  };
}

export const DitherBackground = React.forwardRef<
  HTMLDivElement,
  DitherBackgroundProps
>(function DitherBackground(
  {
    waveColor,
    variant = "blue",
    highlightColor,
    backgroundColor = "var(--background, #ffffff)",
    colorNum = 4,
    pixelSize = 2.5,
    waveSpeed = 1,
    waveFrequency = 1,
    waveAmplitude = 1,
    enableMouseInteraction = true,
    mouseRadius = 0.35,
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
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  const safeVariant: DitherBackgroundVariant =
    variant in PALETTES ? variant : "blue";
  const safeColorNum = clamp(colorNum, 2, 16);
  const safePixelSize = clamp(pixelSize, 2, 3);
  const safeWaveSpeed = clamp(waveSpeed, 0, 3);
  const safeWaveFrequency = clamp(waveFrequency, 0.2, 4);
  const safeWaveAmplitude = clamp(waveAmplitude, 0, 2);
  const safeMouseRadius = clamp(mouseRadius, 0.05, 1.5);
  const animationEnabled = !disableAnimation && !reducedMotion;

  const palette = PALETTES[safeVariant];
  const initialWaveCss =
    waveColor ?? `light-dark(${palette.light.wave}, ${palette.dark.wave})`;
  const initialHighlightCss =
    highlightColor ??
    `light-dark(${palette.light.highlight}, ${palette.dark.highlight})`;
  const fallbackStyle: React.CSSProperties = {
    ...fallbackPaint(
      initialWaveCss,
      initialHighlightCss,
      backgroundColor,
      safePixelSize
    ),
    maskImage: EDGE_MASK,
    WebkitMaskImage: EDGE_MASK,
    imageRendering: "pixelated",
  };
  const canvasStyle: React.CSSProperties = {
    imageRendering: "pixelated",
    visibility: "hidden",
  };

  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;
    if (!root || !canvas) return;

    const pointerTarget: HTMLElement = root.parentElement ?? root;
    const reader = createColorReader(root);
    let theme = resolveTheme({
      root,
      reader,
      variant: safeVariant,
      backgroundColor,
      waveColor,
      highlightColor,
    });

    let renderer: DitherRenderer | null = null;
    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let elapsed = animationEnabled ? 0 : STATIC_TIME;
    let lastTimestamp = 0;
    let mouseActive = false;
    let mouseX = OFFSCREEN_MOUSE;
    let mouseY = OFFSCREEN_MOUSE;
    let targetX = OFFSCREEN_MOUSE;
    let targetY = OFFSCREEN_MOUSE;

    const options: DitherRenderOptions = {
      waveColor: theme.waveColor,
      highlightColor: theme.highlightColor,
      backgroundColor: theme.backgroundColor,
      colorNum: safeColorNum,
      pixelSize: safePixelSize,
      waveSpeed: safeWaveSpeed,
      waveFrequency: safeWaveFrequency,
      waveAmplitude: safeWaveAmplitude,
      mouseX,
      mouseY,
      mouseRadius: safeMouseRadius,
      contentSafe,
      maxIntensity: theme.maxIntensity,
    };

    const setWebglActive = (active: boolean) => {
      if (fallback) fallback.style.visibility = active ? "hidden" : "visible";
      canvas.style.visibility = active ? "visible" : "hidden";
    };

    const applyFallback = () => {
      if (!fallback) return;
      const paint = fallbackPaint(
        theme.waveCss,
        theme.highlightCss,
        theme.backgroundCss,
        safePixelSize
      );
      fallback.style.backgroundColor = paint.backgroundColor;
      fallback.style.backgroundImage = paint.backgroundImage;
      fallback.style.backgroundSize = paint.backgroundSize;
      fallback.style.backgroundPosition = paint.backgroundPosition;
    };

    const drawFrame = () => {
      if (!renderer) return;
      options.waveColor = theme.waveColor;
      options.highlightColor = theme.highlightColor;
      options.backgroundColor = theme.backgroundColor;
      options.maxIntensity = theme.maxIntensity;
      options.mouseX = mouseX;
      options.mouseY = mouseY;
      renderer.setOptions(options);
      renderer.draw(elapsed);
    };

    const canRun = () =>
      Boolean(renderer) && animationEnabled && visible && !document.hidden;

    const stopLoop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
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
      elapsed += delta;

      if (mouseActive) {
        const ease = 1 - Math.exp(-12 * delta);
        mouseX += (targetX - mouseX) * ease;
        mouseY += (targetY - mouseY) * ease;
      } else {
        mouseX = OFFSCREEN_MOUSE;
        mouseY = OFFSCREEN_MOUSE;
      }

      drawFrame();
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || !canRun()) return;
      running = true;
      lastTimestamp = 0;
      raf = requestAnimationFrame(tick);
    };

    const resizeRenderer = () => {
      if (!renderer) return;
      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.resize(
        Math.max(1, rect.width),
        Math.max(1, rect.height),
        dpr,
        safePixelSize
      );
    };

    const handleResize = () => {
      if (!renderer) return;
      resizeRenderer();
      drawFrame();
      if (animationEnabled) startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!animationEnabled || event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;

      targetX = x;
      targetY = y;
      if (!mouseActive) {
        mouseX = x;
        mouseY = y;
      }
      mouseActive = true;

      if (!running) startLoop();
    };

    const onPointerLeave = () => {
      if (!mouseActive) return;
      mouseActive = false;
      targetX = OFFSCREEN_MOUSE;
      targetY = OFFSCREEN_MOUSE;
      if (!running && renderer) {
        mouseX = OFFSCREEN_MOUSE;
        mouseY = OFFSCREEN_MOUSE;
        drawFrame();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (animationEnabled) {
        startLoop();
      }
    };

    const onWindowResize = () => {
      handleResize();
    };

    const applyTheme = () => {
      if (disposed) return;
      theme = resolveTheme({
        root,
        reader,
        variant: safeVariant,
        backgroundColor,
        waveColor,
        highlightColor,
      });
      applyFallback();
      if (renderer) drawFrame();
    };

    const initRenderer = () => {
      if (disposed) return;
      renderer?.dispose();
      renderer = null;

      const created = createDitherRenderer(canvas);
      if (!created) {
        setWebglActive(false);
        applyFallback();
        return;
      }

      renderer = created;
      renderer.setOptions(options);
      resizeRenderer();
      applyFallback();
      drawFrame();
      setWebglActive(true);
      if (animationEnabled) startLoop();
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      setWebglActive(false);
    };

    const onContextRestored = () => {
      initRenderer();
    };

    const interactive = enableMouseInteraction && animationEnabled;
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
              if (!visible) {
                stopLoop();
              } else if (animationEnabled) {
                startLoop();
              }
            },
            { rootMargin: "120px 0px" }
          );
    intersectionObserver?.observe(root);

    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(applyTheme);
    if (mutationObserver) {
      for (const target of [document.documentElement, root.parentElement, root]) {
        if (!target) continue;
        mutationObserver.observe(target, {
          attributes: true,
          attributeFilter: ["class", "style", "data-theme"],
        });
      }
    }

    const colorSchemeQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    colorSchemeQuery?.addEventListener?.("change", applyTheme);

    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);
    window.addEventListener("resize", onWindowResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (interactive) {
      pointerTarget.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      pointerTarget.addEventListener("pointerleave", onPointerLeave);
      pointerTarget.addEventListener("pointercancel", onPointerLeave);
    }

    initRenderer();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
      colorSchemeQuery?.removeEventListener?.("change", applyTheme);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (interactive) {
        pointerTarget.removeEventListener("pointermove", onPointerMove);
        pointerTarget.removeEventListener("pointerleave", onPointerLeave);
        pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      }
      renderer?.dispose();
      renderer = null;
      reader.dispose();
    };
  }, [
    animationEnabled,
    backgroundColor,
    contentSafe,
    enableMouseInteraction,
    highlightColor,
    reducedMotion,
    safeColorNum,
    safeMouseRadius,
    safePixelSize,
    safeVariant,
    safeWaveAmplitude,
    safeWaveFrequency,
    safeWaveSpeed,
    waveColor,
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
        data-dither-fallback=""
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={fallbackStyle}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={canvasStyle}
      />

      {children != null ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
});
