"use client";

import * as React from "react";

import {
  LazyMotion,
  MotionConfig,
  type FeatureBundle,
  type Transition,
} from "motion/react";

import { motion } from "./motion";

/**
 * Maps the CSS motion tokens in `styles/tokens.css` to Motion transitions so
 * JS-orchestrated animation uses the exact same timing and curves as CSS.
 * Keep every duration, easing, spring and gesture threshold here — components
 * should never carry their own timing magic numbers.
 */

const seconds = (milliseconds: number): number => milliseconds / 1000;

/** Motion durations in seconds, mirroring the CSS duration tokens. */
export const motionDurations = {
  fast: seconds(motion.duration.fast),
  base: seconds(motion.duration.base),
  slow: seconds(motion.duration.slow),
  slower: seconds(motion.duration.slower),
} as const;

/** Motion easing curves, mirroring the CSS easing tokens. */
export const motionEases = motion.ease;

/** Shared transition presets used by the Motion-powered components. */
export const transitions = {
  /** Reduced-motion fallback: state applies immediately. */
  instant: { duration: 0 },
  fast: {
    duration: motionDurations.fast,
    ease: motionEases.standard,
  },
  base: {
    duration: motionDurations.base,
    ease: motionEases.standard,
  },
  enter: {
    duration: motionDurations.slow,
    ease: motionEases.out,
  },
  exit: {
    duration: motionDurations.base,
    ease: motionEases.in,
  },
  scrim: {
    duration: motionDurations.base,
    ease: motionEases.standard,
  },
  reveal: {
    duration: motionDurations.slow,
    ease: motionEases.out,
    delay: motionDurations.fast,
  },
  /** Shared-element card → dialog expansion. */
  layout: {
    type: "spring",
    stiffness: 380,
    damping: 36,
    mass: 0.85,
  },
  /** A quieter spring for large panel resizes. */
  panelSize: {
    type: "spring",
    stiffness: 300,
    damping: 32,
    mass: 0.9,
  },
  /** Characters gliding inside `TextMorph`. */
  character: {
    type: "spring",
    stiffness: 420,
    damping: 38,
    mass: 0.7,
  },
  /** Stacked toast pile fan / collapse. */
  stack: {
    type: "spring",
    stiffness: 380,
    damping: 32,
    mass: 0.8,
  },
  /** Snapping a dragged sheet or toast back into place. */
  snapBack: {
    type: "spring",
    stiffness: 420,
    damping: 34,
    mass: 0.8,
  },
} as const satisfies Record<string, Transition>;

/** Token-derived gesture ranges and layout constants. */
export const motionMetrics = {
  /** Travel before a downward sheet drag can dismiss the dialog. */
  sheetDismissDistance: 96,
  /** Downward release speed (px/s) that dismisses the sheet. */
  sheetDismissVelocity: 520,
  /** Horizontal travel before a toast swipe dismisses it. */
  toastSwipeDistance: 80,
  /** Horizontal release speed (px/s) that dismisses a toast. */
  toastSwipeVelocity: 520,
  /** Vertical offset between collapsed stacked toast cards. */
  toastCollapsedStep: 10,
  /** Gap between fanned toast cards. */
  toastExpandedGap: 10,
  /** Scale reduction per card depth while collapsed. */
  toastStackScaleStep: 0.04,
  /** Directional slide distance for panel content transitions. */
  panelSlideDistance: 14,
  /** Character lift for text entering/leaving. */
  textMorphLift: 6,
  /** Default per-character stagger for newly added graphemes (ms). */
  textMorphStaggerMs: 12,
  /** Maximum characters that receive a stagger delay. */
  textMorphStaggerCap: 24,
  /** Default after-expansion delay for revealing dialog details. */
  dialogRevealDelay: motionDurations.fast,
  /** Default time a toast stays visible before auto-dismissing. */
  toastDefaultDuration: 4500,
  /** Measured-height fallback for a toast card before layout is available. */
  toastFallbackHeight: 84,
} as const;

/** Default transition for reduced-motion-safe inline usage. */
export function transitionFor(reduced: boolean, preset: Transition): Transition {
  return reduced ? transitions.instant : preset;
}

export interface MotionProviderProps {
  children: React.ReactNode;
  /**
   * The smallest Motion feature bundle this component needs: `domAnimation`
   * for tween/variant motion, `domLayout` for layout, `domDrag` for drag-only
   * gestures, and `domMax` when drag and layout are combined.
   */
  features: FeatureBundle;
}

/**
 * Scopes Motion's lazy feature bundle and configures reduced motion globally
 * for the component subtree. Every Motion element in this library uses `m`
 * from `motion/react` so unused features stay out of the bundle.
 */
export function MotionProvider({ features, children }: MotionProviderProps) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
