import Image from "next/image";
import Link from "next/link";

import {
  Avatar,
  Badge,
  Button,
  GlassCard,
  ProfileCard,
  ProductCard,
  SpotlightCard,
  StatsCard,
  TiltCard,
} from "@elloraui/ui";

import { ArrowRight, Aperture, Layers3, Sparkles } from "lucide-react";

import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";

const sparkline = (
  <svg
    className="h-5 w-full text-muted"
    viewBox="0 0 120 30"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <polyline
      points="0,22 18,18 36,24 54,12 72,16 90,8 108,11 120,5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function CardsShowcase() {
  return (
    <Section
      id="cards"
      spacing="lg"
      className="scroll-mt-24 overflow-x-clip border-t border-line"
    >
      <Container size="xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            badge="Cards · New"
            size="lg"
            title={
              <>
                Surfaces with{" "}
                <span className="italic">substance.</span>
              </>
            }
            description="Nine production cards built on one quiet surface language. Pointer-reactive tilt and spotlight, image-led commerce, metrics and people — all typed, copy-and-own source with no extra runtime."
          />

          <Link
            href="/components#category-cards"
            className="group inline-flex shrink-0 items-center gap-2 pb-1 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Explore all nine cards
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-12">
          <Reveal className="md:col-span-2 xl:col-span-6">
            <SpotlightCard
              className="flex h-full min-h-[340px] flex-col"
              spotlightIntensity={0.12}
              spotlightRadius={420}
              padding="lg"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  Spotlight Card
                </span>

                <Badge variant="neutral" size="sm">
                  Interactive
                </Badge>
              </div>

              <div className="mt-auto">
                <Sparkles
                  className="size-5 text-muted"
                  aria-hidden="true"
                />

                <h3 className="mt-5 max-w-md text-balance text-2xl font-medium leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[28px]">
                  Light that follows the pointer. Never the room.
                </h3>

                <p className="mt-4 max-w-md text-sm leading-6 text-muted">
                  A restrained radial spotlight and an illuminated border,
                  written straight to the DOM. No per-frame React state, no
                  neon, no blue-tinted dark mode.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  <span>Pointer-driven</span>
                  <span aria-hidden="true">·</span>
                  <span>Reduced-motion safe</span>
                  <span aria-hidden="true">·</span>
                  <span>Touch fallback</span>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={0.06} className="xl:col-span-3">
            <StatsCard
              className="h-full"
              label="Monthly active users"
              value="12,480"
              change={{ value: "+12%", label: "vs last month", positive: true }}
              description="Across every workspace in the last 30 days."
              chart={sparkline}
            />
          </Reveal>

          <Reveal delay={0.12} className="xl:col-span-3">
            <ProfileCard
              className="h-full"
              avatar={<Avatar fallback="SR" aria-label="Sam Rivera" size="lg" />}
              name="Sam Rivera"
              designation="Product Designer"
              status="Available"
              description="Designs interfaces that feel effortless. Based in Lisbon."
              action={
                <Button size="sm" variant="outline">
                  View profile
                </Button>
              }
            />
          </Reveal>

          <Reveal delay={0.04} className="md:col-span-2 xl:col-span-4">
            <TiltCard
              className="h-full min-h-[300px]"
              maxTilt={7}
              hoverScale={1.012}
              padding="lg"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  Tilt Card
                </span>

                <Layers3 className="size-4 text-faint" aria-hidden="true" />
              </div>

              <div className="mt-16">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                  Depth without the gimmick.
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
                  A small, configurable tilt with a spring-like reset. The
                  static card remains the default under touch and reduced
                  motion.
                </p>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={0.1} className="xl:col-span-4">
            <ProductCard
              className="h-full"
              imageAspect="video"
              image={
                <Image
                  src="/images/cards/product-workspace.svg"
                  alt="Team workspace product preview"
                  fill
                  unoptimized
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              }
              name="Team workspace"
              description="Shared folders, real-time presence and granular permissions."
              price="$49/mo"
              category="Growth plan"
              badge="Popular"
              action={
                <Button size="sm" variant="outline">
                  Choose plan
                </Button>
              }
            />
          </Reveal>

          <Reveal delay={0.16} className="md:col-span-2 xl:col-span-4">
            <GlassCard
              className="h-full min-h-[300px] bg-surface/50"
              padding="lg"
              highlight
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  Glass Card
                </span>

                <Aperture className="size-4 text-faint" aria-hidden="true" />
              </div>

              <div className="mt-16">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                  Translucent, still legible.
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
                  A frosted surface for layered backgrounds. Neutral tokens
                  keep contrast intact in light and dark themes.
                </p>
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
