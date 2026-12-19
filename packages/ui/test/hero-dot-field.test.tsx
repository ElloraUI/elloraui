import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DotFieldBackground } from "../src/components/dot-field-background";
import { HeroDotField } from "../src/components/hero-dot-field";

describe("DotFieldBackground", () => {
  beforeEach(() => {
    // jsdom has no canvas implementation. The component falls back to its
    // static markup when `getContext` returns null.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders a decorative masked canvas behind content", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <DotFieldBackground
        ref={ref}
        data-testid="field"
        className="custom-field"
      >
        <span>Content above the field</span>
      </DotFieldBackground>
    );

    const field = screen.getByTestId("field");
    const canvas = field.querySelector("canvas");
    const content = screen.getByText("Content above the field");

    expect(ref.current).toBe(field);
    expect(field).toHaveClass("relative", "isolate", "overflow-hidden", "custom-field");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass(
      "pointer-events-none",
      "absolute",
      "inset-0",
      "h-full",
      "w-full"
    );
    expect(canvas).toHaveStyle({
      maskImage:
        "radial-gradient(ellipse 72% 62% at 50% 45%, black 38%, transparent 100%)",
    });
    expect(content.parentElement).toHaveClass("relative", "z-10");
  });

  it("spreads native attributes onto the root element", () => {
    render(
      <DotFieldBackground
        data-testid="field"
        aria-label="Decorative dot field"
        role="img"
      />
    );

    const field = screen.getByTestId("field");
    expect(field).toHaveAttribute("aria-label", "Decorative dot field");
    expect(field).toHaveAttribute("role", "img");
  });
});

describe("HeroDotField", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders supplied copy, links and a heading at the requested level", () => {
    const ref = createRef<HTMLElement>();

    render(
      <HeroDotField
        ref={ref}
        data-testid="hero"
        headingLevel={2}
        eyebrow="Release 0.3"
        title={
          <>
            A calmer field.
            <span className="block text-muted">A sharper opening.</span>
          </>
        }
        description="Dots lean toward the pointer, then settle."
        primaryAction={{ label: "Start building", href: "/signup" }}
        secondaryAction={{ label: "Read the guide", href: "/guide" }}
        installCommand="pnpm dlx @elloraui/cli add hero-dot-field"
        backgroundProps={{ spacing: 32, needleLength: 14 }}
        className="custom-hero"
      />
    );

    const hero = screen.getByTestId("hero");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: /A calmer field\./,
    });

    expect(ref.current).toBe(hero);
    expect(hero.tagName).toBe("SECTION");
    expect(hero).toHaveClass("relative", "isolate", "overflow-hidden", "custom-hero");
    expect(hero).toHaveAttribute("aria-labelledby", heading.id);
    expect(screen.getByText("Release 0.3")).toBeInTheDocument();
    expect(
      screen.getByText("Dots lean toward the pointer, then settle.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start building/ })).toHaveAttribute(
      "href",
      "/signup"
    );
    expect(screen.getByRole("link", { name: "Read the guide" })).toHaveAttribute(
      "href",
      "/guide"
    );
    expect(
      screen.getByText("pnpm dlx @elloraui/cli add hero-dot-field")
    ).toBeInTheDocument();

    const background = hero.querySelector("[aria-hidden='true'].absolute");
    expect(background).toHaveClass("inset-0");
    expect(background?.querySelector("canvas")).toBeInTheDocument();

    const content = heading.closest(".z-10");
    expect(content).toHaveClass("relative", "z-10");
  });

  it("hides optional pieces when explicitly disabled", () => {
    render(
      <HeroDotField
        eyebrow={null}
        title="Just the headline."
        description={null}
        primaryAction={{ label: "Continue", href: "/continue" }}
        secondaryAction={null}
        installCommand={null}
      >
        <p>Extra content below the action.</p>
      </HeroDotField>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Just the headline." })
    ).toBeInTheDocument();
    expect(screen.queryByText("New · Hero sections")).not.toBeInTheDocument();
    expect(screen.queryByText(/pnpm dlx/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute(
      "href",
      "/continue"
    );
    expect(screen.getByText("Extra content below the action.")).toBeInTheDocument();
  });
});
