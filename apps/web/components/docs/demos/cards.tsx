"use client";

import * as React from "react";

import Image from "next/image";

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
  VelocityTilt,
} from "@elloraui/ui";

import { Aperture, Code2, Link2 } from "lucide-react";

import { releaseSummary } from "./velocity-tilt.data";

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

      <CardContent>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-medium tracking-[-0.03em] text-foreground">
            $1,248
          </span>
          <span className="mb-1 text-sm text-faint">
            vs $1,114 last month
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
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
    <Card variant="interactive" className="w-full max-w-xs">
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

      <CardContent>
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

      <CardContent>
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

      <CardContent>
        <p className="text-sm text-muted">
          A cursor-following radial spotlight with a softly illuminated
          border. Restrained in both themes.
        </p>
      </CardContent>
    </SpotlightCard>
  );
}

export function SpotlightCardFlat() {
  return (
    <SpotlightCard
      className="w-full max-w-sm"
      glow={false}
      spotlightIntensity={0.16}
      spotlightRadius={240}
    >
      <CardHeader>
        <CardTitle>Quiet focus</CardTitle>
        <CardDescription>
          A tighter spotlight without the outer halo.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted">
          Keep the light on the surface itself when the surrounding layout is
          already busy.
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
        <Image
          src="/images/cards/brand-kit.svg"
          alt="ElloraUI brand kit cover"
          fill
          unoptimized
          sizes="(min-width: 640px) 384px, 100vw"
          className="object-cover"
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
      imagePosition="side"
      image={
        <Image
          src="/images/cards/launch-dashboard.svg"
          alt="Launch dashboard preview"
          fill
          unoptimized
          sizes="(min-width: 768px) 240px, 100vw"
          className="object-cover"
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
    <FeatureCard
      className="w-full max-w-sm"
      padding="md"
      visual={<Aperture className="size-5" aria-hidden="true" />}
      title="Ship faster"
      description="Compose production cards in minutes, not days. Copy-and-own source with no build step required."
    />
  );
}

export function FeatureCardWithAction() {
  return (
    <FeatureCard
      className="w-full max-w-sm"
      visual={<Code2 className="size-5" aria-hidden="true" />}
      title="Open source"
      description="MIT-licensed. Use it in commercial and personal projects."
      supporting={
        <>
          <Link2 className="size-4" aria-hidden="true" />
          <span>MIT license</span>
        </>
      }
      action={
        <Button size="sm" variant="outline">
          Read the license
        </Button>
      }
    />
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
            <Link2 className="size-4" aria-hidden="true" />
          </a>

          <a
            href="#"
            title="LinkedIn"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            aria-label="LinkedIn"
          >
            <Link2 className="size-4" aria-hidden="true" />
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

export function ProfileCardCompact() {
  return (
    <ProfileCard
      className="w-full max-w-xs"
      padding="sm"
      avatar={<Avatar fallback="AM" aria-label="Avery Morgan" size="lg" />}
      name="Avery Morgan"
      designation="Staff Engineer"
      status="On leave"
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
        <Image
          src="/images/cards/product-workspace.svg"
          alt="Team workspace product preview"
          fill
          unoptimized
          sizes="(min-width: 640px) 384px, 100vw"
          className="object-cover"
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

export function ProductCardMinimal() {
  return (
    <ProductCard
      className="w-full max-w-sm"
      imageAspect="video"
      image={
        <Image
          src="/images/cards/product-workspace.svg"
          alt="Starter workspace product preview"
          fill
          unoptimized
          sizes="(min-width: 640px) 384px, 100vw"
          className="object-cover"
        />
      }
      name="Starter workspace"
      description="A focused workspace for individuals and small projects."
      price="$19/mo"
      category="Starter plan"
    />
  );
}
/* ------------------------------------------------------------------ */
/* VelocityTilt                                                       */
/* ------------------------------------------------------------------ */

export function VelocityTiltDemo() {
  return (
    <VelocityTilt className="w-full max-w-sm">
      <div className="flex items-center justify-between gap-3">
        <Badge variant="soft">v{releaseSummary.version}</Badge>
        <span className="text-xs text-faint">{releaseSummary.date}</span>
      </div>
      <h3 className="mt-4 text-base font-medium tracking-tight text-foreground">
        {releaseSummary.title}
      </h3>
      <p className="mt-1.5 text-sm leading-6 text-muted">
        {releaseSummary.summary}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4">
        {releaseSummary.stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-xs text-faint">{stat.label}</dt>
            <dd className="mt-0.5 font-mono text-sm tabular-nums text-foreground">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-faint">
        Flick the pointer across the card; stop to let it settle upright.
      </p>
    </VelocityTilt>
  );
}
