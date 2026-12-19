"use client";

import * as React from "react";

import {
  AuroraBackground,
  DitherBackground,
  DotFieldBackground,
  FlowFieldBackground,
  GridSpotlightBackground,
  HalftoneBackground,
  HeroAurora,
  HeroDither,
  HeroDotField,
  HeroFlowField,
  HeroGridSpotlight,
  HeroHalftone,
} from "@elloraui/ui";

const COPY_SCRIM =
  "radial-gradient(ellipse 60% 55% at 50% 50%, color-mix(in srgb, var(--background) 68%, transparent) 0%, color-mix(in srgb, var(--background) 46%, transparent) 48%, transparent 78%)";

function CopyScrim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ background: COPY_SCRIM }}
    />
  );
}

function BackgroundCopy({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center px-6 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-foreground">
        {eyebrow}
      </p>
      <p className="mt-3 max-w-[22ch] text-balance text-[clamp(1.5rem,6cqw,2.25rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground">
        {title}
      </p>
      <p className="mt-3 max-w-md text-pretty text-sm leading-6 text-foreground">
        {children}
      </p>
    </div>
  );
}

export function DitherBackgroundDefault() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <DitherBackground aria-hidden="true" className="absolute inset-0" />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Hero background"
        title="Move through the dither field."
      >
        Ordered Bayer pixels drift in blue waves, brighten near the pointer and
        ease off behind the copy.
      </BackgroundCopy>
    </div>
  );
}

export function DitherBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <DitherBackground
        aria-hidden="true"
        variant="sky"
        colorNum={5}
        pixelSize={3}
        waveSpeed={0.8}
        waveFrequency={1.25}
        waveAmplitude={0.9}
        mouseRadius={0.45}
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Sky palette · 5 levels · 3px cells"
        title="Fewer levels, wider cells."
      >
        Tone, cell size, speed, frequency and amplitude are all props, rendered
        at reduced resolution with crisp pixel scaling.
      </BackgroundCopy>
    </div>
  );
}

export function HeroDitherDefault() {
  return (
    <HeroDither
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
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
      className="h-full w-full border-b-0"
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
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <DotFieldBackground aria-hidden="true" className="absolute inset-0" />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Hero background"
        title="Move your pointer across the field."
      >
        Nearby dots grow accent needles, lean into the movement and settle back
        when you stop.
      </BackgroundCopy>
    </div>
  );
}

export function DotFieldBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <DotFieldBackground
        aria-hidden="true"
        spacing={32}
        dotSize={2.5}
        dotColor="var(--line-strong)"
        accentColor="var(--foreground)"
        radius={200}
        needleLength={16}
        strength={1.2}
        ease={0.14}
        swirl={1.1}
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Custom field"
        title="Wider spacing, longer needles."
      >
        Spacing, dot size, colours, radius, needle length, strength, ease and
        swirl tune the field without changing its calm character.
      </BackgroundCopy>
    </div>
  );
}

export function HeroDotFieldDefault() {
  return (
    <HeroDotField
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow="Release 0.3 · Hero sections"
      title={
        <>
          A calmer field.
          <span className="block text-foreground">A sharper opening.</span>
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
      className="h-full w-full border-b-0"
      eyebrow={null}
      title={
        <>
          Backgrounds that
          <span className="block text-foreground">stay out of the way.</span>
        </>
      }
      description="Drop the eyebrow and secondary action when the headline carries the page."
      primaryAction={{ label: "See the component", href: "#" }}
      backgroundProps={{ spacing: 28, dotSize: 1.75, swirl: 0.4 }}
    />
  );
}

export function AuroraBackgroundDefault() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <AuroraBackground aria-hidden="true" className="absolute inset-0" />
      <CopyScrim />
      <BackgroundCopy eyebrow="Hero background" title="Soft light, slow drift.">
        Four blurred blobs follow independent sine paths behind the copy, with
        fine grain and a calm pause for reduced motion.
      </BackgroundCopy>
    </div>
  );
}

export function AuroraBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <AuroraBackground
        aria-hidden="true"
        colors={[
          "light-dark(#4f46e5, #a5b4fc)",
          "light-dark(#0d9488, #5eead4)",
          "light-dark(#0284c7, #7dd3fc)",
        ]}
        speed={0.7}
        blur={80}
        grain={0.5}
        blendMode="screen"
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Three colours · 80px blur"
        title="Wider blur, slower paths."
      >
        Colours accept CSS tokens, light-dark() or plain values; speed, blur,
        grain and blend mode all adapt.
      </BackgroundCopy>
    </div>
  );
}

export function HeroAuroraDefault() {
  return (
    <HeroAurora
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow="Release 0.3 · Hero sections"
      title={{
        lead: "Light that drifts.",
        highlight: "Clarity",
        trail: "that stays.",
      }}
      description="Slow aurora light moves behind the message and eases around the copy, so every word stays readable in either theme."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-aurora"
      backgroundProps={{ speed: 0.8, grain: 0.4 }}
    />
  );
}

export function HeroAuroraMinimal() {
  return (
    <HeroAurora
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow={null}
      title={{
        lead: "A quieter sky.",
        highlight: "Focus",
        trail: "without the noise.",
      }}
      description="A restrained palette and slower drift let the headline carry the page."
      primaryAction={{ label: "See the background", href: "#" }}
      accentColor="#0284c7"
      backgroundProps={{
        colors: [
          "light-dark(#0284c7, #38bdf8)",
          "light-dark(#0d9488, #5eead4)",
        ],
        blur: 72,
        speed: 0.7,
      }}
    />
  );
}

export function GridSpotlightBackgroundDefault() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <GridSpotlightBackground
        aria-hidden="true"
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Hero background"
        title="A grid that follows the pointer."
      >
        A smoothed spotlight reveals a brighter grid near the cursor, with a
        faint trail that settles when the pointer stops.
      </BackgroundCopy>
    </div>
  );
}

export function GridSpotlightBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <GridSpotlightBackground
        aria-hidden="true"
        cellSize={56}
        radius={340}
        intensity={1.2}
        lineColor="var(--line-strong)"
        spotlightColor="light-dark(#2563eb, #60a5fa)"
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="56px cells · 340px radius"
        title="Wider cells, a longer reach."
      >
        Cell size, radius, intensity and both colours are props — the grid
        stays crisp while the light eases.
      </BackgroundCopy>
    </div>
  );
}

export function HeroGridSpotlightDefault() {
  return (
    <HeroGridSpotlight
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow="Release 0.3 · Hero sections"
      title={{
        lead: "A grid that listens.",
        highlight: "Focus",
        trail: "finds you.",
      }}
      description="A crisp hairline grid catches a soft spotlight near the pointer, then settles back into the background without touching the copy."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-grid-spotlight"
      backgroundProps={{ cellSize: 44, radius: 260 }}
    />
  );
}

export function HeroGridSpotlightMinimal() {
  return (
    <HeroGridSpotlight
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow={null}
      title={{
        lead: "Structure in the quiet.",
        highlight: "Precision",
        trail: "follows you.",
      }}
      description="No eyebrow, no secondary action — the grid and headline carry the opening."
      primaryAction={{ label: "See the component", href: "#" }}
      backgroundProps={{ cellSize: 52, radius: 320, intensity: 1.2 }}
    />
  );
}

export function FlowFieldBackgroundDefault() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <FlowFieldBackground aria-hidden="true" className="absolute inset-0" />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="Hero background"
        title="A field in quiet motion."
      >
        Two thousand thin particles follow a curl-noise flow, fading into soft
        trails and bending around a fine pointer.
      </BackgroundCopy>
    </div>
  );
}

export function FlowFieldBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <FlowFieldBackground
        aria-hidden="true"
        particleCount={1200}
        speed={1.3}
        noiseScale={1.4}
        trailLength={26}
        lineWidth={1.2}
        color="light-dark(#0284c7, #7dd3fc)"
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="1,200 particles · longer trails"
        title="Fewer threads, wider sweeps."
      >
        Particle count, noise scale, speed, trail length, width and colour are
        props; small screens reduce the count automatically.
      </BackgroundCopy>
    </div>
  );
}

export function HeroFlowFieldDefault() {
  return (
    <HeroFlowField
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow="Release 0.3 · Hero sections"
      title={{
        lead: "A field in motion.",
        highlight: "Direction",
        trail: "without noise.",
      }}
      description="Thin particles follow a slow curl field, drifting behind the headline while a fine pointer bends the flow near the cursor."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-flow-field"
      backgroundProps={{ speed: 0.9, trailLength: 20 }}
    />
  );
}

export function HeroFlowFieldMinimal() {
  return (
    <HeroFlowField
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow={null}
      title={{
        lead: "Threads that drift.",
        highlight: "Flow",
        trail: "with purpose.",
      }}
      description="A custom accent tints both the highlighted word and the particle field."
      primaryAction={{ label: "See the component", href: "#" }}
      accentColor="#0284c7"
      backgroundProps={{ particleCount: 1200, noiseScale: 1.3 }}
    />
  );
}

export function HalftoneBackgroundDefault() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <HalftoneBackground aria-hidden="true" className="absolute inset-0" />
      <CopyScrim />
      <BackgroundCopy eyebrow="Hero background" title="Dots that breathe.">
        A rotated halftone lattice grows and shrinks through layered waves,
        swelling gently near a fine pointer.
      </BackgroundCopy>
    </div>
  );
}

export function HalftoneBackgroundCustom() {
  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-background px-6 py-10">
      <HalftoneBackground
        aria-hidden="true"
        spacing={26}
        maxDotSize={8}
        dotColor="light-dark(#3f3f46, #d4d4d8)"
        angle={-18}
        speed={0.8}
        className="absolute inset-0"
      />
      <CopyScrim />
      <BackgroundCopy
        eyebrow="26px spacing · 8px dots"
        title="Fewer marks, larger rhythm."
      >
        Spacing, dot size, angle, colour and speed reshape the lattice without
        changing its calm pacing.
      </BackgroundCopy>
    </div>
  );
}

export function HeroHalftoneDefault() {
  return (
    <HeroHalftone
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow="Release 0.3 · Hero sections"
      title={{
        lead: "Dots that breathe.",
        highlight: "Rhythm",
        trail: "in every mark.",
      }}
      description="A rotated halftone lattice pulses through layered waves, growing softly near the pointer while the headline stays still and legible."
      primaryAction={{ label: "Start building", href: "#" }}
      secondaryAction={{ label: "Read the guide", href: "#" }}
      installCommand="pnpm dlx @elloraui/cli add hero-halftone"
      backgroundProps={{ spacing: 22, maxDotSize: 6.5 }}
    />
  );
}

export function HeroHalftoneMinimal() {
  return (
    <HeroHalftone
      compact
      headingLevel={2}
      className="h-full w-full border-b-0"
      eyebrow={null}
      title={{
        lead: "Marks in motion.",
        highlight: "Pattern",
        trail: "with restraint.",
      }}
      description="Hide the eyebrow and secondary CTA to let the halftone field and headline open the page."
      primaryAction={{ label: "See the component", href: "#" }}
      accentColor="#2563eb"
      backgroundProps={{
        spacing: 26,
        maxDotSize: 8,
        angle: -16,
        dotColor: "light-dark(#2563eb, #93c5fd)",
      }}
    />
  );
}
