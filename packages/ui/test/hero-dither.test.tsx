import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DitherBackground } from "../src/components/dither-background";
import { HeroDither } from "../src/components/hero-dither";

describe("DitherBackground", () => {
  beforeEach(() => {
    // jsdom has no GL implementation. The component falls back to its static
    // CSS dither when `getContext` returns null.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a decorative canvas and CSS fallback behind content", () => {
    const ref = createRef<HTMLDivElement>();

    const { container } = render(
      <DitherBackground
        ref={ref}
        data-testid="field"
        className="custom-field"
      >
        <span>Content above the field</span>
      </DitherBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const fallback = field.querySelector("[data-dither-fallback]");
    const content = screen.getByText("Content above the field");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-field"
    );
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(canvas?.style.imageRendering).toBe("pixelated");
    expect(canvas?.style.maskImage).toBe("");
    expect(canvas?.getAttribute("style")).not.toContain("mask-image");

    expect(fallback).toHaveAttribute("aria-hidden", "true");
    expect(fallback).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(fallback?.style.maskImage).toContain("radial-gradient");
    expect(fallback?.getAttribute("style")).toContain("background-image");
    expect(fallback?.getAttribute("style")).toContain("conic-gradient");

    expect(content.parentElement).toHaveClass("relative", "z-10");
    expect(container.firstElementChild).toBe(field);
  });

  it("spreads native attributes and tolerates clamped prop values", () => {
    const { rerender } = render(
      <DitherBackground
        data-testid="field"
        aria-label="Decorative dither field"
        role="img"
        variant="mono"
        colorNum={99}
        pixelSize={12}
        waveSpeed={-4}
        waveFrequency={0}
        waveAmplitude={8}
        mouseRadius={9}
        contentSafe={false}
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative dither field");
    expect(field).toHaveAttribute("role", "img");

    // Reduced-motion and disabled-animation paths still render one static
    // fallback without crashing in a non-GL environment.
    rerender(
      <DitherBackground
        data-testid="field"
        variant="sky"
        disableAnimation
        enableMouseInteraction={false}
      />
    );
    expect(screen.getByTestId("field")).toBeInTheDocument();

    const parent = field.parentElement!;
    fireEvent.pointerMove(parent, { clientX: 12, clientY: 18 });
    fireEvent.pointerLeave(parent);
  });
});

describe("HeroDither", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders supplied copy, accent, links and a heading at the requested level", () => {
    const ref = createRef<HTMLElement>();

    render(
      <HeroDither
        ref={ref}
        data-testid="hero"
        headingLevel={2}
        eyebrow="Release 0.3"
        title={{
          lead: "Waves in the background.",
          highlight: "Clarity",
          trail: "in the foreground.",
        }}
        description="Dither waves drift behind the message."
        primaryAction={{ label: "Start building", href: "/signup" }}
        secondaryAction={{ label: "Read the guide", href: "/guide" }}
        installCommand="pnpm dlx @elloraui/cli add hero-dither"
        accentColor="#0369a1"
        backgroundProps={{ variant: "sky", colorNum: 5 }}
        className="custom-hero"
      />
    );

    const hero = screen.getByTestId("hero");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: /Waves in the background\. Clarity in the foreground\./,
    });

    expect(ref.current).toBe(hero);
    expect(hero.tagName).toBe("SECTION");
    expect(hero).toHaveClass(
      "relative",
      "isolate",
      "overflow-hidden",
      "custom-hero"
    );
    expect(hero).toHaveAttribute("aria-labelledby", heading.id);
    expect(hero.style.getPropertyValue("--hero-dither-accent")).toBe(
      "#0369a1"
    );
    expect(hero.style.getPropertyValue("--hero-dither-accent-strong")).toBe(
      "#0369a1"
    );
    expect(screen.getByText("Release 0.3")).toBeInTheDocument();
    expect(
      screen.getByText("Dither waves drift behind the message.")
    ).toBeInTheDocument();
    expect(screen.getByText("Clarity")).toHaveStyle({
      color: "var(--hero-dither-accent)",
    });
    expect(screen.getByRole("link", { name: /Start building/ })).toHaveAttribute(
      "href",
      "/signup"
    );
    expect(
      screen.getByRole("link", { name: "Read the guide" })
    ).toHaveAttribute("href", "/guide");
    expect(
      screen.getByText("pnpm dlx @elloraui/cli add hero-dither")
    ).toBeInTheDocument();

    const background = hero.querySelector("[aria-hidden='true'].absolute");
    expect(background).toHaveClass("inset-0");
    expect(background?.querySelector("canvas")).toBeInTheDocument();

    const content = heading.closest(".z-10");
    expect(content).toHaveClass("relative", "z-10");
  });

  it("hides optional pieces and falls back to default copy", () => {
    const { rerender } = render(
      <HeroDither
        eyebrow={null}
        title={{
          lead: "Motion without noise.",
          highlight: "Clarity",
        }}
        description={null}
        primaryAction={{ label: "Continue", href: "/continue" }}
        secondaryAction={null}
        installCommand={null}
      >
        <p>Extra content below the action.</p>
      </HeroDither>
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Motion without noise. Clarity",
      })
    ).toBeInTheDocument();
    expect(screen.queryByText("New · Hero sections")).not.toBeInTheDocument();
    expect(screen.queryByText(/pnpm dlx/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute(
      "href",
      "/continue"
    );
    expect(
      screen.getByText("Extra content below the action.")
    ).toBeInTheDocument();

    rerender(<HeroDither />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Waves in the background\. Clarity in the foreground\./,
      })
    ).toBeInTheDocument();
    expect(screen.getByText("New · Hero sections")).toBeInTheDocument();
  });
});
