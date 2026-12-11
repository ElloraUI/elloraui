"use client";

import * as React from "react";

import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  FeatureCard,
  GlassCard,
  ImageCard,
  ProfileCard,
  SpotlightCard,
  StatsCard,
  TiltCard,
  ProductCard,
} from "@elloraui/ui";

import { Aperture, Code2, Link } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Card (foundation)                                                  */
/* ------------------------------------------------------------------ */

export function CardDefault() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div>
          <CardTitle>Usage this month</CardTitle>
          <CardDescription>Across all your workspaces.</CardDescription>
        </div>
        <Badge variant="soft">+12%</Badge>
      </CardHeader>

      <CardContent className="p-6">
        <div className="flex items-end gap-2">
          <span className="text-3xl font-medium tracking-[-0.03em] text-foreground">
            $1,248
          </span>
          <span className="mb-1 text-sm text-faint">
            vs $1,114 last month
          </span>
        </div>

        <div className="mt-6 flex gap-2">
          <Button size="sm" variant="outline">
            View invoice
          </Button>
          <Button size="sm">Upgrade</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function CardInteractive() {
  return (
    <Card variant="interactive" className="w-full max-w-xs p-6">
      <CardTitle>Read the docs</CardTitle>
      <CardDescription>
        Everything from tokens to the full component API.
      </CardDescription>
    </Card>
  );
}

export function CardPadding() {
  return (
    <div className="flex flex-col gap-3">
      <Card padding="none" className="w-full max-w-sm">
        <div className="aspect-video size-full bg-soft" />
      </Card>

      <Card padding="sm" className="w-full max-w-sm">
        <CardTitle>Compact padding</CardTitle>
      </Card>

      <Card padding="lg" className="w-full max-w-sm">
        <CardTitle>Generous padding</CardTitle>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* TiltCard                                                           */
/* ------------------------------------------------------------------ */

export function TiltCardDefault() {
  return (
    <TiltCard className="w-full max-w-sm" maxTilt={8} hoverScale={1.02}>
      <CardHeader>
        <CardTitle>Insights dashboard</CardTitle>
        <CardDescription>Pointer-reactive 3D surface.</CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        <p className="text-sm text-muted">
          Tilt, spotlight and glare follow the pointer. Disables under
          touch and reduced motion.
        </p>
      </CardContent>
    </TiltCard>
  );
}

export function TiltCardSubtle() {
  return (
    <TiltCard
      className="w-full max-w-sm"
      maxTilt={4}
      hoverScale={1.005}
      spotlight={false}
      glare={false}
    >
      <CardHeader>
        <CardTitle>Quiet tilt</CardTitle>
        <CardDescription>
          Reduced motion and spotlight disabled.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        <p className="text-sm text-muted">
          A gentle 3D surface without the spotlight or glare layers.
        </p>
      </CardContent>
    </TiltCard>
  );
}

/* ------------------------------------------------------------------ */
/* SpotlightCard                                                      */
/* ------------------------------------------------------------------ */

export function SpotlightCardDefault() {
  return (
    <SpotlightCard className="w-full max-w-sm" spotlightRadius={340}>
      <CardHeader>
        <CardTitle>Analytics overview</CardTitle>
        <CardDescription>
          Move the pointer to illuminate the surface.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        <p className="text-sm text-muted">
          A cursor-following radial spotlight with a softly illuminated
          border. Restrained in both themes.
        </p>
      </CardContent>
    </SpotlightCard>
  );
}

/* ------------------------------------------------------------------ */
/* ImageCard                                                          */
/* ------------------------------------------------------------------ */

export function ImageCardTop() {
  return (
    <ImageCard
      className="w-full max-w-sm"
      aspect="wide"
      imagePosition="top"
      image={
        <img
          src="/logos/logo.png"
          alt="ElloraUI"
          className="size-full object-cover"
          width={720}
          height={450}
          loading="lazy"
          decoding="async"
        />
      }
      title="Brand kit"
      description="Logos, marks and usage guidelines for the ElloraUI brand."
      badge="Design"
      action={<Button size="sm">View guidelines</Button>}
    />
  );
}

export function ImageCardSide() {
  return (
    <ImageCard
      className="w-full max-w-[640px]"
      aspect="portrait"
      imagePosition="side"
      image={
        <img
          src="/logos/logo.png"
          alt="Product"
          className="size-full object-cover"
          width={400}
          height={600}
          loading="lazy"
          decoding="async"
        />
      }
      title="Launch dashboard"
      description="The fastest way to ship your next feature, from idea to deploy."
      badge="New"
      action={<Button size="sm">Get started</Button>}
    />
  );
}

/* ------------------------------------------------------------------ */
/* FeatureCard                                                        */
/* ------------------------------------------------------------------ */

export function FeatureCardDefault() {
  return (
    <FeatureCard className="w-full max-w-sm" padding="md">
      <Aperture className="size-5" aria-hidden="true" />

      <CardTitle>Ship faster</CardTitle>

      <CardDescription>
        Compose production cards in minutes, not days. Copy-and-own source
        with no build step required.
      </CardDescription>
    </FeatureCard>
  );
}

export function FeatureCardWithAction() {
  return (
    <FeatureCard className="w-full max-w-sm">
      <Code2 className="size-5 text-muted" aria-hidden="true" />

      <CardTitle>Open source</CardTitle>

      <CardDescription>
        MIT-licensed. Use it in commercial and personal projects.
      </CardDescription>

      <div className="mt-4 flex items-center gap-2 text-sm text-muted">
        <Link className="size-4" aria-hidden="true" />
        <span>MIT license</span>
      </div>

      <CardFooter className="mt-6">
        <Button size="sm" variant="outline">
          Read the license
        </Button>
      </CardFooter>
    </FeatureCard>
  );
}

/* ------------------------------------------------------------------ */
/* GlassCard                                                          */
/* ------------------------------------------------------------------ */

export function GlassCardDefault() {
  return (
    <GlassCard className="w-full max-w-sm" blur="md">
      <CardTitle>Frosted surface</CardTitle>

      <CardDescription>
        Translucent backdrop-blur card with a subtle border. Reads clearly
        in light and dark themes.
      </CardDescription>
    </GlassCard>
  );
}

export function GlassCardHighlight() {
  return (
    <GlassCard className="w-full max-w-sm" blur="lg" highlight>
      <CardTitle>Highlighted surface</CardTitle>

      <CardDescription>
        Stronger blur with a faint top edge and slightly deeper shadow.
      </CardDescription>

      <CardFooter className="mt-6">
        <Button size="sm" variant="outline">
          Explore
        </Button>
      </CardFooter>
    </GlassCard>
  );
}

/* ------------------------------------------------------------------ */
/* ProfileCard                                                        */
/* ------------------------------------------------------------------ */

export function ProfileCardDefault() {
  return (
    <ProfileCard
      className="w-full max-w-sm"
      avatar={<Avatar fallback="SR" className="bg-surface" />}
      name="Sam Rivera"
      designation="Product Designer"
      status="Available"
      description="Designs interfaces that feel effortless. Based in Lisbon."
      social={
        <>
          <a
            href="#"
            title="GitHub"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            aria-label="GitHub"
          >
            <Link className="size-4" aria-hidden="true" />
          </a>

          <a
            href="#"
            title="LinkedIn"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            aria-label="LinkedIn"
          >
            <Link className="size-4" aria-hidden="true" />
          </a>
        </>
      }
      action={
        <Button size="sm" variant="outline">
          Message
        </Button>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* StatsCard                                                          */
/* ------------------------------------------------------------------ */

const sparkline = (
  <svg
    className="h-4 w-full"
    viewBox="0 0 120 30"
    preserveAspectRatio="none"
    role="img"
    aria-label="Trend"
    focusable="false"
  >
    <polyline
      points="0,20 24,14 48,26 72,10 96,18 120,8"
      fill="none"
      stroke="var(--muted)"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function StatsCardDefault() {
  return (
    <StatsCard
      className="w-full max-w-sm"
      label="Monthly active users"
      value="12,480"
      change={{ value: "+12%", label: "vs last month", positive: true }}
      description="Active users across all workspaces in the last 30 days."
      chart={sparkline}
    />
  );
}

export function StatsCardDeclining() {
  return (
    <StatsCard
      className="w-full max-w-sm"
      label="Deploy failures"
      value="3"
      change={{ value: "-2", label: "vs last week", positive: false }}
      description="Failed deployments in the production environment."
    />
  );
}

/* ------------------------------------------------------------------ */
/* ProductCard                                                        */
/* ------------------------------------------------------------------ */

export function ProductCardDefault() {
  return (
    <ProductCard
      className="w-full max-w-sm"
      imageAspect="square"
      image={
        <img
          src="/logos/logo.png"
          alt="Product"
          className="size-full object-cover"
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
        />
      }
      name="Team workspace"
      description="Shared folders, real-time presence and granular permissions."
      price="$49/mo"
      category="Growth plan"
      badge="Popular"
      action={<Button size="sm">Choose plan</Button>}
    />
  );
}