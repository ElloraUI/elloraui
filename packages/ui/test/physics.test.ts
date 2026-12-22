import { describe, expect, it } from "vitest";

import {
  advanceSpring,
  clampStagger,
  computeTransformOrigin,
  createSpring,
  createVelocityTracker,
  decayVelocity,
  originToCss,
  progressAtTime,
  pushVelocitySample,
  resetVelocityTracker,
  snapToNearest,
  staggerDelayMs,
  velocityToTilt,
} from "../src/lib/physics";
import { computeFloatingPosition } from "../src/lib/position";

describe("spring solver", () => {
  it("converges to the target and reports rest", () => {
    const spring = createSpring(0);
    let moving = true;
    for (let i = 0; i < 400 && moving; i += 1) {
      moving = advanceSpring(spring, 100, 1 / 60, {
        stiffness: 220,
        damping: 26,
      });
    }
    expect(moving).toBe(false);
    expect(spring.value).toBe(100);
    expect(spring.velocity).toBe(0);
  });

  it("overshoots with an underdamped spring", () => {
    const spring = createSpring(0);
    let peak = 0;
    for (let i = 0; i < 60; i += 1) {
      advanceSpring(spring, 100, 1 / 60, { stiffness: 300, damping: 14 });
      peak = Math.max(peak, spring.value);
    }
    expect(peak).toBeGreaterThan(100);
  });

  it("stays stable across a long frame gap", () => {
    const spring = createSpring(0);
    advanceSpring(spring, 100, 5, { stiffness: 400, damping: 20 });
    expect(Number.isFinite(spring.value)).toBe(true);
    expect(spring.value).toBeLessThan(500);
  });

  it("treats a zero delta as no movement", () => {
    const spring = createSpring(0);
    expect(advanceSpring(spring, 10, 0)).toBe(true);
    expect(spring.value).toBe(0);
  });
});

describe("velocity tracker", () => {
  it("ignores the first sample and estimates subsequent speed", () => {
    const tracker = createVelocityTracker();
    expect(pushVelocitySample(tracker, 0, 0)).toBe(0);
    const velocity = pushVelocitySample(tracker, 12, 16);
    expect(velocity).toBeGreaterThan(0);
    expect(velocity).toBeLessThanOrEqual(12 / 0.016);
  });

  it("smooths toward the raw velocity instead of jumping to it", () => {
    const tracker = createVelocityTracker(0);
    pushVelocitySample(tracker, 0, 0);
    const first = pushVelocitySample(tracker, 16, 16);
    const second = pushVelocitySample(tracker, 32, 32);
    expect(second).toBeGreaterThan(first);
    expect(second).toBeLessThanOrEqual(1000);
  });

  it("decays after a pause and resets cleanly", () => {
    const tracker = createVelocityTracker();
    pushVelocitySample(tracker, 0, 0);
    pushVelocitySample(tracker, 40, 20);
    const before = tracker.velocity;
    const afterGap = pushVelocitySample(tracker, 80, 500);
    expect(afterGap).toBeLessThan(before);
    expect(afterGap).toBeGreaterThanOrEqual(0);

    resetVelocityTracker(tracker, 80, 1000);
    expect(tracker.velocity).toBe(0);
    expect(tracker.lastValue).toBe(80);
    expect(tracker.lastTime).toBe(1000);
  });

  it("handles negative direction and non-advancing timestamps", () => {
    const tracker = createVelocityTracker();
    pushVelocitySample(tracker, 100, 0);
    const left = pushVelocitySample(tracker, 80, 16);
    expect(left).toBeLessThan(0);
    const frozen = pushVelocitySample(tracker, 60, 16);
    expect(frozen).toBe(left);
  });

  it("decays velocity exponentially", () => {
    const decayed = decayVelocity(100, 0.1, 0.1);
    expect(decayed).toBeCloseTo(100 * Math.exp(-1), 5);
    expect(decayVelocity(100, 0, 0.1)).toBe(100);
  });
});

describe("progress and snapping", () => {
  it("maps elapsed time to clamped linear progress", () => {
    expect(progressAtTime(0, 0, 1000)).toBe(0);
    expect(progressAtTime(500, 0, 1000)).toBe(0.5);
    expect(progressAtTime(1400, 0, 1000)).toBe(1);
    expect(progressAtTime(10, 20, 1000)).toBe(0);
    expect(progressAtTime(10, 0, 0)).toBe(1);
  });

  it("picks the nearest point without velocity", () => {
    const points = [0, 100, 200];
    expect(snapToNearest(40, points)).toBe(0);
    expect(snapToNearest(70, points)).toBe(1);
    expect(snapToNearest(160, points)).toBe(2);
    expect(snapToNearest(10, [])).toBe(-1);
  });

  it("lets a flick jump ahead using release velocity", () => {
    const points = [0, 100, 200];
    expect(snapToNearest(60, points, 0)).toBe(1);
    expect(snapToNearest(60, points, 600, 0.12)).toBe(1);
    expect(snapToNearest(60, points, -900, 0.12)).toBe(0);
    expect(snapToNearest(0, points, 5000, 0.12)).toBe(2);
  });

  it("clamps velocity-based tilt symmetrically", () => {
    expect(velocityToTilt(0, 10)).toBe(0);
    expect(velocityToTilt(450, 10, 900)).toBe(5);
    expect(velocityToTilt(9000, 10, 900)).toBe(10);
    expect(velocityToTilt(-9000, 10, 900)).toBe(-10);
    expect(velocityToTilt(900, 0)).toBe(0);
    expect(velocityToTilt(900, 10, 0)).toBe(0);
  });

  it("caps stagger steps and reading-order delays", () => {
    expect(clampStagger(-10)).toBe(0);
    expect(clampStagger(64)).toBe(40);
    expect(clampStagger(Number.NaN)).toBe(0);
    expect(staggerDelayMs(0, 25)).toBe(0);
    expect(staggerDelayMs(3, 25)).toBe(75);
    expect(staggerDelayMs(50, 25)).toBe(175);
  });
});

describe("origin and placement math", () => {
  const anchor = { left: 100, top: 40, width: 80, height: 32 };
  const floating = { left: 60, top: 80, width: 200, height: 160 };

  it("points the origin at the anchor centre", () => {
    const origin = computeTransformOrigin(anchor, floating);
    expect(origin.x).toBe(80);
    expect(origin.y).toBe(8);
    expect(originToCss(origin)).toBe("80.0px 8.0px");
  });

  it("keeps the origin at least padding px inside the surface", () => {
    const origin = computeTransformOrigin(
      { left: -200, top: -200, width: 10, height: 10 },
      floating,
      12
    );
    expect(origin.x).toBe(12);
    expect(origin.y).toBe(12);
    const far = computeTransformOrigin(
      { left: 900, top: 900, width: 10, height: 10 },
      floating,
      12
    );
    expect(far.x).toBe(188);
    expect(far.y).toBe(148);
  });

  it("places, offsets and clamps a floating panel inside the viewport", () => {
    const viewport = { width: 800, height: 600 };
    const solved = computeFloatingPosition({
      anchor: { left: 200, top: 100, width: 120, height: 40 },
      content: { width: 240, height: 180 },
      viewport,
      placement: "bottom-start",
      offset: 8,
    });
    expect(solved.placement).toBe("bottom-start");
    expect(solved.left).toBe(200);
    expect(solved.top).toBe(148);
  });

  it("flips to the opposite side when the preferred side overflows", () => {
    const viewport = { width: 800, height: 600 };
    const solved = computeFloatingPosition({
      anchor: { left: 200, top: 520, width: 120, height: 40 },
      content: { width: 240, height: 200 },
      viewport,
      placement: "bottom-start",
      offset: 8,
    });
    expect(solved.placement).toBe("top-start");
    expect(solved.top).toBe(520 - 200 - 8);
  });

  it("slides horizontally back inside the padding when centered near an edge", () => {
    const viewport = { width: 360, height: 600 };
    const solved = computeFloatingPosition({
      anchor: { left: 320, top: 40, width: 32, height: 32 },
      content: { width: 220, height: 120 },
      viewport,
      placement: "bottom",
      offset: 6,
      viewportPadding: 8,
    });
    expect(solved.left).toBe(360 - 220 - 8);
    expect(solved.top).toBe(78);
  });
});
