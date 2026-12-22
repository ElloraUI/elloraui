import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HeroAurora } from "../src/components/hero-aurora";
import { HeroFlowField } from "../src/components/hero-flow-field";
import { HeroGridSpotlight } from "../src/components/hero-grid-spotlight";
import { HeroHalftone } from "../src/components/hero-halftone";
import { HeroLiquidGradient } from "../src/components/hero-liquid-gradient";
import { HeroMetaballs } from "../src/components/hero-metaballs";
import { HeroRipple } from "../src/components/hero-ripple";

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

const heroCases = [
  {
    name: "HeroAurora",
    Component: HeroAurora,
    defaultHeading:
      "Light that drifts. Clarity that stays.",
    customTitle: {
      lead: "Soft light behind.",
      highlight: "Focus",
      trail: "in front.",
    },
    customHeading: "Soft light behind. Focus in front.",
  },
  {
    name: "HeroGridSpotlight",
    Component: HeroGridSpotlight,
    defaultHeading: "A grid that listens. Focus finds you.",
    customTitle: {
      lead: "Structure in the quiet.",
      highlight: "Precision",
      trail: "follows you.",
    },
    customHeading: "Structure in the quiet. Precision follows you.",
  },
  {
    name: "HeroFlowField",
    Component: HeroFlowField,
    defaultHeading: "A field in motion. Direction without noise.",
    customTitle: {
      lead: "Threads in motion.",
      highlight: "Flow",
      trail: "with purpose.",
    },
    customHeading: "Threads in motion. Flow with purpose.",
  },
  {
    name: "HeroHalftone",
    Component: HeroHalftone,
    defaultHeading: "Dots that breathe. Rhythm in every mark.",
    customTitle: {
      lead: "Marks that breathe.",
      highlight: "Pattern",
      trail: "in motion.",
    },
    customHeading: "Marks that breathe. Pattern in motion.",
  },
  {
    name: "HeroLiquidGradient",
    Component: HeroLiquidGradient,
    defaultHeading: "Colour that settles. Liquid without noise.",
    customTitle: {
      lead: "Soft tones behind.",
      highlight: "Clarity",
      trail: "in front.",
    },
    customHeading: "Soft tones behind. Clarity in front.",
  },
  {
    name: "HeroMetaballs",
    Component: HeroMetaballs,
    defaultHeading: "Many bodies. One field, drawn in ink.",
    customTitle: {
      lead: "Shapes in common.",
      highlight: "Surface",
      trail: "at the edges.",
    },
    customHeading: "Shapes in common. Surface at the edges.",
  },
  {
    name: "HeroRipple",
    Component: HeroRipple,
    defaultHeading: "A quiet grid, bent by gesture.",
    customTitle: {
      lead: "Rules held still.",
      highlight: "Waves",
      trail: "pass through.",
    },
    customHeading: "Rules held still. Waves pass through.",
  },
] as const;

describe.each(heroCases)("$name", ({
  Component,
  defaultHeading,
  customTitle,
  customHeading,
}) => {
  it("renders supplied copy, links and heading level over its background", () => {
    const ref = createRef<HTMLElement>();

    render(
      <Component
        ref={ref}
        data-testid="hero"
        headingLevel={2}
        eyebrow="Release 0.3"
        title={customTitle}
        description="Supporting copy from props."
        primaryAction={{ label: "Start building", href: "/signup" }}
        secondaryAction={{ label: "Read the guide", href: "/guide" }}
        installCommand="pnpm dlx @elloraui/cli add hero"
        accentColor="#0369a1"
        className="custom-hero"
      />
    );

    const hero = screen.getByTestId("hero");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: customHeading,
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
    expect(hero.style.getPropertyValue("--hero-accent")).toBe("#0369a1");
    expect(screen.getByText("Release 0.3")).toBeInTheDocument();
    expect(screen.getByText("Supporting copy from props.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start building/ })).toHaveAttribute(
      "href",
      "/signup"
    );
    expect(screen.getByRole("link", { name: "Read the guide" })).toHaveAttribute(
      "href",
      "/guide"
    );
    expect(
      screen.getByText("pnpm dlx @elloraui/cli add hero")
    ).toBeInTheDocument();

    const highlight = screen.getByText(customTitle.highlight);
    expect(highlight).toHaveStyle({ color: "var(--hero-accent)" });

    const background = hero.querySelector("[aria-hidden='true'].absolute");
    expect(background).toHaveClass("inset-0");
    expect(background).toBeInTheDocument();

    const content = heading.closest(".z-10");
    expect(content).toHaveClass("relative", "z-10");
  });

  it("hides optional pieces when disabled and falls back to default copy", () => {
    const { rerender } = render(
      <Component
        eyebrow={null}
        title={customTitle}
        description={null}
        primaryAction={{ label: "Continue", href: "/continue" }}
        secondaryAction={null}
        installCommand={null}
      >
        <p>Extra content below the action.</p>
      </Component>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: customHeading })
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

    rerender(<Component />);
    expect(
      screen.getByRole("heading", { level: 1, name: defaultHeading })
    ).toBeInTheDocument();
    expect(screen.getByText("New · Hero sections")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get started/ })).toHaveAttribute(
      "href",
      "#"
    );
  });
});
