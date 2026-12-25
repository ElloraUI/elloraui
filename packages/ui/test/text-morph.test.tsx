import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TextMorph } from "../src/components/text-morph";
import {
  createGraphemeTokens,
  lcsGraphemeMatches,
  reconcileGraphemes,
  segmentGraphemes,
} from "../src/lib/text-morph";
import {
  motionDurations,
  motionEases,
  motionMetrics,
  transitions,
  transitionFor,
} from "../src/lib/motion-transitions";
import { motion } from "../src/lib/motion";

describe("segmentGraphemes", () => {
  it("keeps surrogate pairs, flags, combining marks and ZWJ families intact", () => {
    expect(segmentGraphemes("a👍🏽")).toEqual(["a", "👍🏽"]);
    expect(segmentGraphemes("🇮🇳🇺🇸")).toEqual(["🇮🇳", "🇺🇸"]);
    expect(segmentGraphemes("e\u0301")).toEqual(["e\u0301"]);
    expect(segmentGraphemes("👨‍👩‍👧‍👦")).toEqual(["👨‍👩‍👧‍👦"]);
    expect(segmentGraphemes("")).toEqual([]);
    expect(segmentGraphemes("a\nb")).toEqual(["a", "\n", "b"]);
  });
});

describe("lcsGraphemeMatches", () => {
  it("matches common graphemes in order", () => {
    expect(lcsGraphemeMatches(["a", "b", "c"], ["a", "x", "c"]))
      .toEqual([
        { oldIndex: 0, newIndex: 0, char: "a" },
        { oldIndex: 2, newIndex: 2, char: "c" },
      ]);
  });

  it("handles insertions, removals, replacements and empty inputs", () => {
    expect(lcsGraphemeMatches([], ["a"])).toEqual([]);
    expect(lcsGraphemeMatches(["a"], [])).toEqual([]);
    expect(lcsGraphemeMatches(["a", "b"], ["z", "a", "b", "c"])).toEqual([
      { oldIndex: 0, newIndex: 1, char: "a" },
      { oldIndex: 1, newIndex: 2, char: "b" },
    ]);
    const replaced = lcsGraphemeMatches(["a", "b"], ["x", "y"]);
    expect(replaced).toEqual([]);
  });

  it("works on repeated characters and grapheme clusters", () => {
    const match = lcsGraphemeMatches(
      segmentGraphemes("banana"),
      segmentGraphemes("ananas")
    );
    expect(match.map((entry) => entry.char).join("")).toBe("anana");
    for (const entry of match) {
      expect(entry.oldIndex).toBeGreaterThanOrEqual(0);
      expect(entry.newIndex).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("reconcileGraphemes", () => {
  it("preserves ids for matched graphemes and creates fresh ids for additions", () => {
    let nextId = 0;
    const createId = () => `id-${++nextId}`;
    const initial = createGraphemeTokens("Plan", createId);
    expect(initial.map((token) => token.char)).toEqual([
      "P",
      "l",
      "a",
      "n",
    ]);

    const updated = reconcileGraphemes(initial, segmentGraphemes("Plans!"), createId);
    expect(updated.map((token) => token.char)).toEqual([
      "P",
      "l",
      "a",
      "n",
      "s",
      "!",
    ]);
    expect(updated[0].id).toBe(initial[0].id);
    expect(updated[3].id).toBe(initial[3].id);
    expect(new Set(updated.map((token) => token.id)).size).toBe(6);
    expect(updated[4].id).not.toBe(initial[0].id);
  });
});

describe("motion transitions", () => {
  it("mirrors CSS motion tokens and derives second-based durations", () => {
    expect(motionDurations.fast).toBe(motion.duration.fast / 1000);
    expect(motionDurations.base).toBe(motion.duration.base / 1000);
    expect(motionDurations.slow).toBe(motion.duration.slow / 1000);
    expect(motionDurations.slower).toBe(motion.duration.slower / 1000);
    expect(motionEases).toBe(motion.ease);
    expect(transitions.base.duration).toBe(motionDurations.base);
    expect(transitions.enter.ease).toBe(motion.ease.out);
    expect(transitionFor(true, transitions.base)).toEqual(transitions.instant);
    expect(transitionFor(false, transitions.base)).toBe(transitions.base);
  });

  it("exposes explicit gesture thresholds", () => {
    expect(motionMetrics.sheetDismissDistance).toBeGreaterThan(0);
    expect(motionMetrics.sheetDismissVelocity).toBeGreaterThan(0);
    expect(motionMetrics.toastSwipeDistance).toBeGreaterThan(0);
    expect(motionMetrics.toastSwipeVelocity).toBeGreaterThan(0);
  });
});

describe("TextMorph", () => {
  it("exposes the full string accessibly and hides animated glyphs", () => {
    const { container } = render(<TextMorph text="Ship faster" />);

    expect(screen.getByText("Ship faster")).toBeInTheDocument();
    const visual = container.querySelector('[data-slot="text-morph-visual"]');
    expect(visual).toHaveAttribute("aria-hidden", "true");
    expect(
      container.querySelectorAll('[data-slot="text-morph-char"]')
    ).toHaveLength("Ship faster".length);
    expect(container.firstElementChild).not.toHaveAttribute("aria-live");
  });

  it("announces politely only when announce is true", () => {
    const { rerender } = render(<TextMorph text="Deploying" announce />);
    const root = screen.getByText("Deploying").parentElement;

    expect(root).toHaveAttribute("aria-live", "polite");
    expect(root).toHaveAttribute("aria-atomic", "true");

    rerender(<TextMorph text="Deployed" announce />);
    expect(screen.getByText("Deployed")).toBeInTheDocument();
    expect(screen.queryByText("Deploying")).not.toBeInTheDocument();
  });

  it("keeps DOM node identity for surviving characters across text changes", async () => {
    const { container, rerender } = render(<TextMorph text="Build" />);
    const initialChars = Array.from(
      container.querySelectorAll<HTMLElement>('[data-slot="text-morph-char"]')
    );
    const firstB = initialChars[0];

    rerender(<TextMorph text="Builder" />);

    const updatedChars = Array.from(
      container.querySelectorAll<HTMLElement>('[data-slot="text-morph-char"]')
    );
    expect(updatedChars[0]).toBe(firstB);
    expect(
      Array.from(updatedChars)
        .map((node) => node.textContent)
        .join("")
    ).toContain("Builder");
    expect(screen.getByText("Builder")).toBeInTheDocument();
  });

  it("renders multiline newlines and keeps grapheme clusters in one span", () => {
    const { container } = render(
      <TextMorph text={"Line one\nLine two 👨‍👩‍👧‍👦"} />
    );

    expect(container.querySelectorAll("br")).toHaveLength(1);
    const chars = Array.from(
      container.querySelectorAll('[data-slot="text-morph-char"]')
    ).map((node) => node.textContent);
    expect(chars).toContain("👨‍👩‍👧‍👦");
    expect(chars.join("")).toBe("Line oneLine two 👨‍👩‍👧‍👦");
  });

  it("supports custom elements, RTL and stagger clamping", () => {
    const { container } = render(
      <TextMorph as="h2" text="مرحبا" dir="rtl" stagger={999} />
    );

    const heading = container.querySelector("h2");
    expect(heading).toHaveAttribute("dir", "rtl");
    expect(screen.getByText("مرحبا")).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-slot="text-morph-char"]')
    ).toHaveLength(5);
  });
});
