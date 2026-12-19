"use client";

import * as React from "react";

import {
  DitherBackground,
  DotFieldBackground,
  HeroDither,
  HeroDotField,
} from "@elloraui/ui";

export function DitherBackgroundDefault() {
  return (
    <DitherBackground className="flex min-h-[18rem] w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-line bg-background">
      <div className="max-w-md px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </p>
        <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-foreground">
          Move through the dither field.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Ordered Bayer pixels drift in blue waves, brighten near the pointer
          and ease off behind the copy.
        </p>
      </div>
    </DitherBackground>
  );
}

export function DitherBackgroundCustom() {
  return (
    <DitherBackground
      variant="sky"
      colorNum={5}
      pixelSize={3}
      waveSpeed={0.8}
      waveFrequency={1.25}
      waveAmplitude={0.9}
      mouseRadius={0.45}
      className="flex min-h-[18rem] w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-line bg-background"
    >
      <div className="max-w-sm px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          Sky palette · 5 levels · 3px cells
        </p>
        <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-foreground">
          Fewer levels, wider cells.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Tone, cell size, speed, frequency and amplitude are all props, rendered
          at reduced resolution with crisp pixel scaling.
        </p>
      </div>
    </DitherBackground>
  );
}

export function HeroDitherDefault() {
  return (
    <HeroDither
      compact
      headingLevel={2}
      className="w-full rounded-xl border border-line"
      eyebrow="Release 0.3 · Hero sections"
      title={{
        lead: "Waves in the background.",
        highlight: "Clarity",
        trail: "in the foreground.",
      }}
      description="Dither waves drift behind the message and soften around the copy, so every word, link and accent stays readable."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-dither"
      backgroundProps={{ variant: "blue", colorNum: 4, pixelSize: 2.5 }}
    />
  );
}

export function HeroDitherMinimal() {
  return (
    <HeroDither
      compact
      headingLevel={2}
      className="w-full rounded-xl border border-line"
      eyebrow={null}
      accentColor="#0369a1"
      title={{
        lead: "Motion without noise.",
        highlight: "Clarity",
        trail: "without compromise.",
      }}
      description="A quieter blue palette, a custom accent and no eyebrow. The headline carries the page while the field stays composed."
      primaryAction={{ label: "See the background", href: "#" }}
      backgroundProps={{
        variant: "sky",
        waveFrequency: 1.15,
        waveAmplitude: 0.9,
        mouseRadius: 0.4,
      }}
    />
  );
}

export function DotFieldBackgroundDefault() {
  return (
    <DotFieldBackground className="flex min-h-[18rem] w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-line bg-background">
      <div className="max-w-sm px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </p>
        <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-foreground">
          Move your pointer across the field.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Nearby dots grow accent needles, lean into the movement and settle
          back when you stop.
        </p>
      </div>
    </DotFieldBackground>
  );
}

export function DotFieldBackgroundCustom() {
  return (
    <DotFieldBackground
      spacing={32}
      dotSize={2.5}
      dotColor="var(--line-strong)"
      accentColor="var(--foreground)"
      radius={200}
      needleLength={16}
      strength={1.2}
      ease={0.14}
      swirl={1.1}
      className="flex min-h-[18rem] w-full max-w-2xl items-center justify-center overflow-hidden rounded-xl border border-line bg-background"
    >
      <p className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
        Wider spacing, longer needles, stronger swirl
      </p>
    </DotFieldBackground>
  );
}

export function HeroDotFieldDefault() {
  return (
    <HeroDotField
      compact
      headingLevel={2}
      className="w-full rounded-xl border border-line"
      eyebrow="Release 0.3 · Hero sections"
      title={
        <>
          A calmer field.
          <span className="block text-muted">A sharper opening.</span>
        </>
      }
      description="A responsive dot grid that notices the pointer without competing with the message. Every line of copy and the primary action come from props."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-dot-field"
      backgroundProps={{ spacing: 24, needleLength: 12, swirl: 0.65 }}
    />
  );
}

export function HeroDotFieldMinimal() {
  return (
    <HeroDotField
      compact
      headingLevel={2}
      className="w-full rounded-xl border border-line"
      eyebrow={null}
      title={
        <>
          Backgrounds that
          <span className="block text-muted">stay out of the way.</span>
        </>
      }
      description="Drop the eyebrow and secondary action when the headline carries the page."
      primaryAction={{ label: "See the component", href: "#" }}
      backgroundProps={{ spacing: 28, dotSize: 1.75, swirl: 0.4 }}
    />
  );
}
