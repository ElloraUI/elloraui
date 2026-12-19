import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuroraBackground } from "../src/components/aurora-background";
import { FlowFieldBackground } from "../src/components/flow-field-background";
import { GridSpotlightBackground } from "../src/components/grid-spotlight-background";
import { HalftoneBackground } from "../src/components/halftone-background";

const EDGE_MASK =
  "radial-gradient(ellipse 86% 78% at 50% 46%, black 42%, transparent 100%)";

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
