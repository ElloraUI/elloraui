export const EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION = {
  ease: EASE,
  duration: {
    fast: 0.2,
    base: 0.7,
    slow: 0.85,
  },
  stagger: 0.08,
} as const;
