export const EASE = [0.21, 0.47, 0.32, 0.98] as const;

export const MOTION = {
  ease: EASE,
  duration: {
    fast: 0.35,
    base: 0.6,
    slow: 0.85,
  },
} as const;