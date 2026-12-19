/**
 * Small imperative motion helpers shared by pointer-driven components.
 * All animation runs in requestAnimationFrame on refs — never React state
 * per frame — and callers clean their frames/listeners up on unmount.
 */

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** Frame-rate independent smoothing factor for a responsiveness constant. */
export function damp(deltaSeconds: number, responsiveness = 14): number {
  return 1 - Math.exp(-responsiveness * Math.min(deltaSeconds, 0.064));
}

/** Cubic ease-out used by JS snap-backs (matches --ease-out closely). */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Whether a pointer event comes from a finger/pen without hover. */
export function isCoarsePointer(pointerType: string): boolean {
  return pointerType === "touch" || pointerType === "pen";
}

export function prefersReducedMotionNow(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Advance a critically damped spring toward `target`.
 * Returns true while still moving; callers stop their rAF loop when false.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  deltaSeconds: number,
  options: { stiffness?: number; damping?: number } = {}
): boolean {
  const stiffness = options.stiffness ?? 220;
  const damping = options.damping ?? 26;
  const dt = Math.min(Math.max(deltaSeconds, 0.001), 0.05);
  const displacement = state.value - target;
  const acceleration = -stiffness * displacement - damping * state.velocity;
  state.velocity += acceleration * dt;
  state.value += state.velocity * dt;

  if (Math.abs(state.value - target) < 0.001 && Math.abs(state.velocity) < 0.01) {
    state.value = target;
    state.velocity = 0;
    return false;
  }

  return true;
}
