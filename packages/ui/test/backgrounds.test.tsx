import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuroraBackground } from "../src/components/aurora-background";
import { FlowFieldBackground } from "../src/components/flow-field-background";
import { GridSpotlightBackground } from "../src/components/grid-spotlight-background";
import { HalftoneBackground } from "../src/components/halftone-background";
import { LiquidGradientBackground } from "../src/components/liquid-gradient-background";
import { MetaballsBackground } from "../src/components/metaballs-background";
import { RippleBackground } from "../src/components/ripple-background";

const EDGE_MASK =
  "radial-gradient(ellipse 86% 78% at 50% 46%, black 42%, transparent 100%)";

/** DOM children excluding the hidden colour probe used to resolve tokens. */
const domChildren = (element: Element) =>
  Array.from(element.children).filter(
    (child) => !child.hasAttribute("data-color-probe")
  );

describe("AuroraBackground", () => {
  it("renders decorative drifting layers and content above them", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <AuroraBackground
        ref={ref}
        data-testid="field"
        className="custom-field"
      >
        <span>Content above the light</span>
      </AuroraBackground>
    );

    const field = screen.getByTestId("field");
    const content = screen.getByText("Content above the light");
    const decorative = field.querySelector(":scope > [aria-hidden='true']");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-field"
    );
    expect(decorative).toHaveClass("pointer-events-none", "absolute", "inset-0");
    expect(decorative?.style.maskImage).toBe(EDGE_MASK);
    expect(decorative?.querySelectorAll("span.rounded-full")).toHaveLength(4);
    expect(content.parentElement).toHaveClass("relative", "z-10");

    // The center scrim sits between the decorative layer and the content.
    expect(field.children).toHaveLength(3);
  });

  it("spreads native props and tolerates clamped values", () => {
    const { rerender } = render(
      <AuroraBackground
        data-testid="field"
        aria-label="Decorative aurora"
        role="img"
        speed={99}
        blur={-20}
        grain={4}
        colors={["var(--foreground)"]}
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative aurora");
    expect(field).toHaveAttribute("role", "img");

    rerender(
      <AuroraBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
        blendMode="screen"
      />
    );

    expect(field.children).toHaveLength(1);
  });
});

describe("GridSpotlightBackground", () => {
  it("renders gridded spotlight layers behind content", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <GridSpotlightBackground
        ref={ref}
        data-testid="field"
        className="custom-grid"
      >
        <span>Content above the grid</span>
      </GridSpotlightBackground>
    );

    const field = screen.getByTestId("field");
    const content = screen.getByText("Content above the grid");
    const layer = field.querySelector(":scope > [aria-hidden='true']");
    const children = Array.from(layer?.children ?? []);

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-grid"
    );
    expect(layer).toHaveClass("pointer-events-none", "absolute", "inset-0");
    expect(layer?.style.getPropertyValue("--gs-radius")).toBe("240px");
    expect(children).toHaveLength(3);
    expect(children[0]?.style.backgroundImage).toContain("var(--line)");
    expect(children[0]?.style.backgroundSize).toBe("40px 40px");
    expect(children[1]?.style.backgroundImage).toContain("var(--accent)");
    expect(children[1]?.style.maskImage).toContain("radial-gradient");
    expect(content.parentElement).toHaveClass("relative", "z-10");
  });

  it("spreads native props, clamps numbers and responds to pointer events", () => {
    const { rerender } = render(
      <GridSpotlightBackground
        data-testid="field"
        aria-label="Decorative spotlight grid"
        cellSize={4}
        radius={9999}
        intensity={9}
        lineColor="var(--line-strong)"
        spotlightColor="var(--foreground)"
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative spotlight grid");

    const layer = field.querySelector(":scope > [aria-hidden='true']");
    expect(layer?.style.getPropertyValue("--gs-radius")).toBe("960px");

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 20, clientY: 30 });
    fireEvent.pointerLeave(parent);

    rerender(
      <GridSpotlightBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
      />
    );

    expect(screen.getByTestId("field").children).toHaveLength(1);
  });
});

describe("FlowFieldBackground", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a decorative masked canvas and safe scrim behind content", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <FlowFieldBackground
        ref={ref}
        data-testid="field"
        className="custom-flow"
      >
        <span>Content above the flow</span>
      </FlowFieldBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const content = screen.getByText("Content above the flow");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-flow"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(canvas?.style.maskImage).toBe(EDGE_MASK);
    expect(field.children).toHaveLength(3);
    expect(content.parentElement).toHaveClass("relative", "z-10");
  });

  it("spreads native attributes and tolerates extreme values", () => {
    const { rerender } = render(
      <FlowFieldBackground
        data-testid="field"
        aria-label="Decorative particle flow"
        particleCount={99999}
        speed={99}
        noiseScale={-4}
        trailLength={0}
        lineWidth={99}
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative particle flow");

    fireEvent.pointerMove(field.parentElement!, { clientX: 12, clientY: 18 });
    fireEvent.pointerLeave(field.parentElement!);

    rerender(
      <FlowFieldBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
        enableMouseInteraction={false}
      />
    );

    expect(screen.getByTestId("field").children).toHaveLength(1);
  });
});

describe("HalftoneBackground", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a decorative masked canvas and safe scrim behind content", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <HalftoneBackground
        ref={ref}
        data-testid="field"
        className="custom-halftone"
      >
        <span>Content above the dots</span>
      </HalftoneBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const content = screen.getByText("Content above the dots");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-halftone"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(canvas?.style.maskImage).toBe(EDGE_MASK);
    expect(field.children).toHaveLength(3);
    expect(content.parentElement).toHaveClass("relative", "z-10");
  });

  it("spreads native attributes and tolerates extreme values", () => {
    const { rerender } = render(
      <HalftoneBackground
        data-testid="field"
        aria-label="Decorative halftone lattice"
        spacing={1}
        maxDotSize={400}
        angle={720}
        speed={99}
        dotColor="var(--line-strong)"
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative halftone lattice");

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 16, clientY: 22 });
    fireEvent.pointerLeave(parent);

    rerender(
      <HalftoneBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
        enableMouseInteraction={false}
      />
    );

    expect(screen.getByTestId("field").children).toHaveLength(1);
  });
});

describe("LiquidGradientBackground", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a decorative canvas, static fallback and safe scrim behind content", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <LiquidGradientBackground
        ref={ref}
        data-testid="field"
        className="custom-liquid"
      >
        <span>Content above the gradient</span>
      </LiquidGradientBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const fallback = field.querySelector("[data-liquid-fallback]");
    const content = screen.getByText("Content above the gradient");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-liquid"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(fallback).toHaveAttribute("aria-hidden", "true");
    expect(fallback).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(fallback?.style.maskImage).toBe(EDGE_MASK);
    expect(fallback?.getAttribute("style")).toContain("radial-gradient");
    expect(content.parentElement).toHaveClass("relative", "z-10");
    // fallback, canvas, scrim, content
    expect(domChildren(field)).toHaveLength(4);
  });

  it("spreads native props, clamps values and hides optional layers", () => {
    const { rerender } = render(
      <LiquidGradientBackground
        data-testid="field"
        aria-label="Decorative liquid gradient"
        role="img"
        colors={["#0a0a0b"]}
        speed={99}
        scale={-4}
        grain={9}
        distortion={-2}
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative liquid gradient");
    expect(field).toHaveAttribute("role", "img");

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 12, clientY: 18 });
    fireEvent.pointerLeave(parent);

    rerender(
      <LiquidGradientBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
        enableMouseInteraction={false}
      />
    );

    const next = screen.getByTestId("field");
    expect(domChildren(next)).toHaveLength(2);
    expect(next.querySelector("[data-liquid-fallback]")).not.toBeNull();
  });

  it("keeps the static fallback under reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList
    );

    render(
      <LiquidGradientBackground data-testid="field" className="h-64" />
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const fallback = field.querySelector<HTMLElement>(
      "[data-liquid-fallback]"
    );
    expect(canvas?.style.visibility).toBe("hidden");
    expect(fallback?.style.visibility).toBe("");
  });
});

describe("MetaballsBackground", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders ink-like blobs on canvas with a flat CSS fallback", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <MetaballsBackground
        ref={ref}
        data-testid="field"
        className="custom-metaballs"
        colors={["var(--background)", "var(--foreground)"]}
      >
        <span>Content above the bodies</span>
      </MetaballsBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const fallback = field.querySelector("[data-metaballs-fallback]");
    const content = screen.getByText("Content above the bodies");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-metaballs"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(fallback).toHaveAttribute("aria-hidden", "true");
    expect(fallback?.style.maskImage).toBe(EDGE_MASK);
    expect(fallback?.getAttribute("style")).toContain("radial-gradient");
    expect(content.parentElement).toHaveClass("relative", "z-10");
    expect(domChildren(field)).toHaveLength(4);
  });

  it("spreads native attributes and tolerates clamped values", () => {
    const { rerender } = render(
      <MetaballsBackground
        data-testid="field"
        aria-label="Decorative ink field"
        count={99}
        colors={["#fafafa", "#111111", "#d97706"]}
        speed={-10}
        threshold={10}
        smoothness={0}
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative ink field");

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 24, clientY: 30 });
    fireEvent.pointerLeave(parent);

    rerender(
      <MetaballsBackground
        data-testid="field"
        count={4}
        disableAnimation
        contentSafe={false}
        enableMouseInteraction={false}
      />
    );

    const next = screen.getByTestId("field");
    expect(domChildren(next)).toHaveLength(2);
    expect(next.querySelector("[data-metaballs-fallback]")).not.toBeNull();
  });
});

describe("RippleBackground", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a displaced line lattice with a static CSS fallback", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <RippleBackground
        ref={ref}
        data-testid="field"
        className="custom-ripple"
        pattern="lines"
      >
        <span>Content above the lattice</span>
      </RippleBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const fallback = field.querySelector("[data-ripple-fallback]");
    const content = screen.getByText("Content above the lattice");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-ripple"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(fallback).toHaveAttribute("aria-hidden", "true");
    expect(fallback?.style.maskImage).toBe(EDGE_MASK);
    expect(fallback?.getAttribute("style")).toContain("repeating-linear-gradient");
    expect(content.parentElement).toHaveClass("relative", "z-10");
    expect(domChildren(field)).toHaveLength(4);
  });

  it("switches to dots, spreads native props and tolerates clamped values", () => {
    const { rerender } = render(
      <RippleBackground
        data-testid="field"
        aria-label="Decorative ripple grid"
        pattern="dots"
        damping={99}
        waveSpeed={-4}
        maxRipples={99}
        color="var(--foreground)"
        backgroundColor="var(--background)"
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative ripple grid");

    const fallback = field.querySelector<HTMLElement>(
      "[data-ripple-fallback]"
    );
    expect(fallback?.getAttribute("style")).toContain("radial-gradient");

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 20, clientY: 30 });
    fireEvent.pointerDown(parent, { clientX: 20, clientY: 30, button: 0 });
    fireEvent.pointerLeave(parent);

    rerender(
      <RippleBackground
        data-testid="field"
        disableAnimation
        contentSafe={false}
        enableMouseInteraction={false}
      />
    );

    const next = screen.getByTestId("field");
    expect(domChildren(next)).toHaveLength(2);
    expect(next.querySelector("[data-ripple-fallback]")).not.toBeNull();
  });
});
