/**
 * Shared colour resolution for the shader backgrounds.
 *
 * Props can be any CSS colour — including `var(--token)`, `color-mix()`,
 * `light-dark()` and `oklch()` — so we resolve them in the browser once per
 * theme change and hand concrete channels to WebGL.
 */

export type RgbColor = readonly [number, number, number];
export type LinearRgb = readonly [number, number, number];

export interface ColorReader {
  /** Resolve a CSS colour string to 8-bit sRGB channels. */
  read(value: string): RgbColor | null;
  /** Remove the hidden probe element. */
  dispose(): void;
}

export interface ResolvedColor {
  rgb: RgbColor;
  linear: LinearRgb;
  css: string;
}

/** Clamp a numeric value, falling back when it is not finite. */
export function clampColor(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}

/** Parse common CSS colour forms without touching the DOM. */
export function parseCssColor(input: string): RgbColor | null {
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
          Math.round(clampColor(channels[0], 0, 255)),
          Math.round(clampColor(channels[1], 0, 255)),
          Math.round(clampColor(channels[2], 0, 255)),
        ];
      }
    }
  }

  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (srgb) {
    return [
      Math.round(clampColor(parseFloat(srgb[1]), 0, 1) * 255),
      Math.round(clampColor(parseFloat(srgb[2]), 0, 1) * 255),
      Math.round(clampColor(parseFloat(srgb[3]), 0, 1) * 255),
    ];
  }

  return null;
}

export function srgbToLinear(channel: number): number {
  const value = clampColor(channel / 255, 0, 1);
  return value <= 0.04045
    ? value / 12.92
    : Math.pow((value + 0.055) / 1.055, 2.4);
}

export function rgbToLinear(rgb: RgbColor): LinearRgb {
  return [srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2])];
}

export function rgbToCss(rgb: RgbColor): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * Create a colour reader that probes computed styles inside `root`, so
 * inherited tokens and the active color-scheme match the component context.
 */
export function createColorReader(root: HTMLElement): ColorReader {
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.setAttribute("data-color-probe", "");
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

  const readFromCanvas = (css: string): RgbColor | null => {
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

  const read = (input: string): RgbColor | null => {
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

    // Let the browser resolve nested CSS colours (color-mix, light-dark, oklch…).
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

/** Read the active `color-scheme` from the component and document root. */
export function readColorScheme(root: HTMLElement): "dark" | "light" | "" {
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

/**
 * Detect whether the component is sitting on a dark surface. Uses the
 * declared `color-scheme` first, then falls back to the luminance of
 * `backgroundColorRaw`.
 */
export function detectDarkTheme(
  root: HTMLElement,
  reader: ColorReader,
  backgroundColorRaw = "var(--background, #ffffff)"
): boolean {
  const scheme = readColorScheme(root);
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  let isDark = scheme === "dark" || (scheme === "" && prefersDark);

  if (scheme === "") {
    const raw = backgroundColorRaw.trim() || "var(--background, #ffffff)";
    const fallback = parseCssColor(isDark ? "#0a0a0b" : "#ffffff")!;
    const background = reader.read(raw) ?? fallback;
    const linear = rgbToLinear(background);
    isDark = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2] < 0.32;
  }

  return isDark;
}

/** Resolve a colour and derive its linear WebGL and concrete CSS forms. */
export function resolveThemeColor(
  reader: ColorReader,
  raw: string,
  fallback: RgbColor | string
): ResolvedColor {
  const fallbackRgb =
    typeof fallback === "string"
      ? (parseCssColor(fallback) ?? ([255, 255, 255] as const))
      : fallback;
  const rgb = reader.read(raw) ?? fallbackRgb;
  return {
    rgb,
    linear: rgbToLinear(rgb),
    css: rgbToCss(rgb),
  };
}
