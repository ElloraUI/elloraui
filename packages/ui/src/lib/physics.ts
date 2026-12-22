/**
 * Pure motion math shared by physics-driven components.
 *
 * Nothing here touches React or the DOM, so components can run these helpers
 * inside rAF loops on refs without causing re-renders, and unit tests can
 * exercise the math directly.
 */

/** A one-dimensional spring state (position + velocity). */
export interface SpringState {
  /** Current value in the spring's unit (px, deg, 0–1 …). */
  value: number;
  /** Current velocity in units per second. */
  velocity: number;
}

/** Spring parameters. `damping = 2 * sqrt(stiffness * mass)` is critical. */
export interface SpringOptions {
  /** Restoring force constant. Higher settles faster. */
  stiffness?: number;
  /** Resistive constant. Lower values overshoot more. */
  damping?: number;
  /** Inertial mass. Defaults to 1. */
  mass?: number;
}

/** Create a spring at rest. */
export function createSpring(value = 0): SpringState {
  return { value, velocity: 0 };
}

/**
 * Advance a spring toward `target` by `deltaSeconds` using semi-implicit
 * Euler integration in small fixed substeps, so stiff springs stay stable
 * even after a slow frame or a background-tab jump.
 *
 * Returns `true` while the spring is still moving and `false` once it has
 * snapped to rest — callers stop their rAF loop when it returns `false`.
 */
export function advanceSpring(
  state: SpringState,
  target: number,
  deltaSeconds: number,
  options: SpringOptions = {}
): boolean {
  const stiffness = options.stiffness ?? 220;
  const damping = options.damping ?? 2 * Math.sqrt(stiffness * (options.mass ?? 1));
  const mass = options.mass ?? 1;
  const dt = Math.min(Math.max(deltaSeconds, 0), 0.064);
  const stepSize = 1 / 240;
  const steps = Math.max(1, Math.ceil(dt / stepSize));
  const h = dt > 0 ? dt / steps : 0;

  for (let index = 0; index < steps; index += 1) {
    const acceleration =
      (-stiffness * (state.value - target) - damping * state.velocity) / mass;
    state.velocity += acceleration * h;
    state.value += state.velocity * h;
  }

  if (
    Math.abs(state.value - target) < 0.0005 &&
    Math.abs(state.velocity) < 0.005
  ) {
    state.value = target;
    state.velocity = 0;
    return false;
  }

  return true;
}

/* --- Velocity smoothing --------------------------------------------------- */

/** Smoothed pointer velocity estimator. */
export interface VelocityTracker {
  /** Exponentially smoothed velocity in units per second. */
  velocity: number;
  /** Last sampled coordinate. */
  lastValue: number;
  /** Last sample timestamp in milliseconds, or `null` before the first. */
  lastTime: number | null;
}

/** Create a velocity tracker at rest. */
export function createVelocityTracker(initial = 0): VelocityTracker {
  return { velocity: 0, lastValue: initial, lastTime: null };
}

/** Forget the previous sample so the next one starts a fresh baseline. */
export function resetVelocityTracker(
  tracker: VelocityTracker,
  value: number = tracker.lastValue,
  timeMs?: number
): void {
  tracker.lastValue = value;
  tracker.velocity = 0;
  tracker.lastTime = timeMs ?? null;
}

/**
 * Feed one pointer sample (position + timestamp in ms) into the tracker and
 * return the smoothed velocity in units per second.
 *
 * The raw delta is smoothed with an exponential moving average whose time
 * constant is `tauSeconds` (45ms by default — roughly two frames at 60fps).
 * Gaps longer than 120ms are treated as a pause rather than a huge spike.
 */
export function pushVelocitySample(
  tracker: VelocityTracker,
  value: number,
  timeMs: number,
  tauSeconds = 0.045
): number {
  if (tracker.lastTime === null) {
    tracker.lastValue = value;
    tracker.lastTime = timeMs;
    return tracker.velocity;
  }

  const dt = (timeMs - tracker.lastTime) / 1000;
  const delta = value - tracker.lastValue;
  tracker.lastValue = value;

  if (dt <= 0) return tracker.velocity;

  if (dt > 0.12) {
    tracker.lastTime = timeMs;
    tracker.velocity *= Math.exp(-dt / 0.06);
    return tracker.velocity;
  }

  const alpha = 1 - Math.exp(-dt / Math.max(tauSeconds, 0.001));
  tracker.velocity += (delta / dt - tracker.velocity) * alpha;
  tracker.lastTime = timeMs;
  return tracker.velocity;
}

/** Exponentially decay a velocity toward zero. */
export function decayVelocity(
  velocity: number,
  deltaSeconds: number,
  tauSeconds = 0.11
): number {
  return velocity * Math.exp(-Math.max(deltaSeconds, 0) / Math.max(tauSeconds, 0.001));
}

/* --- Progress and snapping ------------------------------------------------ */

/** Linear progress (0–1) for an elapsed-time gesture such as press-and-hold. */
export function progressAtTime(
  nowMs: number,
  startMs: number,
  durationMs: number
): number {
  if (durationMs <= 0) return 1;
  return Math.min(1, Math.max(0, (nowMs - startMs) / durationMs));
}

/**
 * Velocity-aware snapping: project the offset forward by `lookaheadSeconds`
 * using the release velocity, then return the index of the nearest point.
 * A fast flick therefore lands on the next segment even before crossing it.
 */
export function snapToNearest(
  offset: number,
  points: readonly number[],
  velocity = 0,
  lookaheadSeconds = 0.12
): number {
  if (points.length === 0) return -1;

  const projected = offset + velocity * lookaheadSeconds;
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let index = 0; index < points.length; index += 1) {
    const distance = Math.abs(points[index] - projected);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }

  // With no velocity, fall back to the point truly nearest the raw offset so
  // the slow drag realigns with what the user sees under the pointer.
  if (Math.abs(velocity) < 1) {
    let nearest = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (let index = 0; index < points.length; index += 1) {
      const distance = Math.abs(points[index] - offset);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
    }
    return nearest;
  }

  return bestIndex;
}

/* --- Rotation from velocity ---------------------------------------------- */

/**
 * Map a smoothed pointer velocity (px/s) to a tilt angle in degrees.
 * `referenceVelocity` is the speed that reaches `maxTilt`; the result is
 * symmetric and clamped to `[-maxTilt, maxTilt]`.
 */
export function velocityToTilt(
  velocity: number,
  maxTilt: number,
  referenceVelocity = 900
): number {
  const limit = Math.max(0, maxTilt);
  if (limit === 0 || referenceVelocity <= 0) return 0;
  const raw = (velocity / referenceVelocity) * limit;
  return Math.min(limit, Math.max(-limit, raw));
}

/* --- Stagger and reading-order delays ------------------------------------- */

/** Clamp a stagger step to the 0–40ms band this library allows. */
export function clampStagger(stepMs: number): number {
  if (!Number.isFinite(stepMs)) return 0;
  return Math.min(40, Math.max(0, stepMs));
}

/** Reading-order delay for item `index`: capped at 8 staggered items. */
export function staggerDelayMs(
  index: number,
  stepMs: number,
  maxStaggered = 8
): number {
  const clampedIndex = Math.min(Math.max(0, Math.floor(index)), Math.max(0, maxStaggered - 1));
  return clampedIndex * clampStagger(stepMs);
}

/* --- Transform origin ----------------------------------------------------- */

/** A rectangle in viewport (or any shared) coordinates. */
export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A local-space origin point inside the floating element. */
export interface OriginPoint {
  /** Distance from the floating element's left edge, in px. */
  x: number;
  /** Distance from the floating element's top edge, in px. */
  y: number;
}

/**
 * Compute the transform-origin of a floating element so it appears to grow
 * from `anchor`. Both rectangles must be expressed in the same coordinate
 * space (typically viewport pixels after clamping). The origin is kept at
 * least `padding` px inside the floating element so the scale never looks
 * like it comes from outside the surface.
 */
export function computeTransformOrigin(
  anchor: RectLike,
  floating: RectLike,
  padding = 10
): OriginPoint {
  const width = Math.max(floating.width, 0);
  const height = Math.max(floating.height, 0);
  const padX = Math.min(padding, width / 2);
  const padY = Math.min(padding, height / 2);
  const anchorCenterX = anchor.left + anchor.width / 2;
  const anchorCenterY = anchor.top + anchor.height / 2;

  return {
    x: Math.min(Math.max(anchorCenterX - floating.left, padX), width - padX),
    y: Math.min(Math.max(anchorCenterY - floating.top, padY), height - padY),
  };
}

/** Format an origin point for the CSS `transform-origin` property. */
export function originToCss(origin: OriginPoint): string {
  return `${origin.x.toFixed(1)}px ${origin.y.toFixed(1)}px`;
}
