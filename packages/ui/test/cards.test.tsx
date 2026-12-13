import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  Card,
  CardBody,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../src/components/card";
import { FeatureCard } from "../src/components/feature-card";
import { GlassCard } from "../src/components/glass-card";
import { ImageCard } from "../src/components/image-card";
import { ProductCard } from "../src/components/product-card";
import { ProfileCard } from "../src/components/profile-card";
import { SpotlightCard } from "../src/components/spotlight-card";
import { StatsCard } from "../src/components/stats-card";
import { TiltCard } from "../src/components/tilt-card";

describe("Card", () => {
  it("composes header, content and description", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Usage</CardTitle>
          <CardDescription>Across all workspaces.</CardDescription>
        </CardHeader>
        <CardContent>$1,248</CardContent>
      </Card>
    );

    expect(screen.getByRole("heading", { name: "Usage" })).toBeInTheDocument();
    expect(screen.getByText("Across all workspaces.")).toBeInTheDocument();
    expect(screen.getByText("$1,248")).toBeInTheDocument();
  });

  it("keeps CardBody as a CardContent alias", () => {
    expect(CardBody).toBe(CardContent);
  });
});

describe("TiltCard", () => {
  it("renders children and rests flat", () => {
    render(<TiltCard data-testid="tilt">Depth</TiltCard>);

    const card = screen.getByTestId("tilt");
    const surface = card.querySelector<HTMLElement>(".will-change-transform");

    expect(screen.getByText("Depth")).toBeInTheDocument();
    expect(surface?.style.transform).toBe(
      "rotateX(0deg) rotateY(0deg) scale(1)"
    );
  });

  it("scales on pointer enter and resets on leave", () => {
    render(
      <TiltCard data-testid="tilt" hoverScale={1.02}>
        Depth
      </TiltCard>
    );

    const card = screen.getByTestId("tilt");
    const surface = card.querySelector<HTMLElement>(".will-change-transform");

    fireEvent.pointerEnter(card);
    expect(surface?.style.transform).toContain("scale(1.02)");

    fireEvent.pointerLeave(card);
    expect(surface?.style.transform).toContain("scale(1)");
  });
});

describe("SpotlightCard", () => {
  it("lights the spotlight on pointer enter", () => {
    render(
      <SpotlightCard data-testid="spotlight" spotlightIntensity={0.2}>
        Glow
      </SpotlightCard>
    );

    const card = screen.getByTestId("spotlight");
    const spotlight = card.querySelector<HTMLElement>("span.z-10");

    expect(screen.getByText("Glow")).toBeInTheDocument();
    expect(spotlight).toBeInTheDocument();

    fireEvent.pointerEnter(card);
    expect(spotlight?.style.opacity).toBe("0.2");
  });
});

describe("GlassCard", () => {
  it("applies blur and highlight treatments", () => {
    render(
      <GlassCard data-testid="glass" blur="lg" highlight>
        Translucent
      </GlassCard>
    );

    const card = screen.getByTestId("glass");

    expect(screen.getByText("Translucent")).toBeInTheDocument();
    expect(card.className).toContain("backdrop-blur-lg");
    expect(card.className).toContain("border-t-white/20");
  });
});

describe("FeatureCard", () => {
  it("renders content props and custom children", () => {
    render(
      <FeatureCard
        title="Ship faster"
        description="Compose production cards."
        supporting={<span>Typed</span>}
      >
        <span>Custom content</span>
      </FeatureCard>
    );

    expect(
      screen.getByRole("heading", { name: "Ship faster" })
    ).toBeInTheDocument();
    expect(screen.getByText("Typed")).toBeInTheDocument();
    expect(screen.getByText("Custom content")).toBeInTheDocument();
  });
});

describe("ImageCard", () => {
  it("applies the requested aspect ratio and content action", () => {
    const { container } = render(
      <ImageCard
        aspect="video"
        image={<span data-testid="image" />}
        title="Brand kit"
        action={<button type="button">View</button>}
      />
    );

    expect(container.querySelector(".aspect-video")).toBeInTheDocument();
    expect(screen.getByTestId("image")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View" })).toBeInTheDocument();
  });

  it("supports a side media layout", () => {
    const { container } = render(
      <ImageCard
        imagePosition="side"
        image={<span data-testid="image" />}
        title="Launch"
      />
    );

    expect(container.querySelector(".md\\:col-span-5")).toBeInTheDocument();
    expect(screen.getByTestId("image")).toBeInTheDocument();
  });
});

describe("ProductCard", () => {
  it("renders name, price, category and action", () => {
    const { container } = render(
      <ProductCard
        imageAspect="wide"
        image={<span data-testid="image" />}
        name="Team workspace"
        price="$49/mo"
        category="Growth plan"
        action={<button type="button">Choose</button>}
      />
    );

    expect(container.querySelector(".aspect-\\[21\\/9\\]")).toBeInTheDocument();
    expect(screen.getByText("Team workspace")).toBeInTheDocument();
    expect(screen.getByText("$49/mo")).toBeInTheDocument();
    expect(screen.getByText("Growth plan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose" })).toBeInTheDocument();
  });
});

describe("ProfileCard", () => {
  it("renders the identity and status", () => {
    render(
      <ProfileCard
        name="Sam Rivera"
        designation="Product Designer"
        status="Available"
      />
    );

    expect(screen.getByText("Sam Rivera")).toBeInTheDocument();
    expect(screen.getByText("Product Designer")).toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();
  });
});

describe("StatsCard", () => {
  it("renders the value and trend", () => {
    render(
      <StatsCard
        label="Monthly active users"
        value="12,480"
        change={{ value: "+12%", label: "vs last month", positive: true }}
      />
    );

    expect(screen.getByText("Monthly active users")).toBeInTheDocument();
    expect(screen.getByText("12,480")).toBeInTheDocument();
    expect(screen.getByText("+12%")).toBeInTheDocument();
    expect(screen.getByText("vs last month")).toBeInTheDocument();
  });
});
