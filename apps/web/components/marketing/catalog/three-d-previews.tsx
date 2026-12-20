"use client";

import * as React from "react";

import {
  ExplodedLayers,
  Globe,
  Marquee3D,
  Marquee3DCard,
  TiltCard3D,
  TiltCard3DLayer,
  RingCarousel,
  type ExplodedLayer,
  type GlobeArc,
  type GlobeMarker,
} from "@elloraui/ui";

import { Check, ChevronRight, ShieldCheck } from "lucide-react";

const previewMarkers: GlobeMarker[] = [
  { id: "fra", lat: 50.11, lng: 8.68, label: "Frankfurt" },
  { id: "iad", lat: 38.95, lng: -77.45, label: "Ashburn" },
  { id: "sin", lat: 1.35, lng: 103.82, label: "Singapore" },
  { id: "gru", lat: -23.55, lng: -46.63, label: "São Paulo" },
];

const previewArcs: GlobeArc[] = [
  { from: "fra", to: "iad" },
  { from: "fra", to: "sin" },
  { from: "iad", to: "gru" },
];

const previewCards = [
  { meta: "Foundations", title: "Type scale", description: "Six steps from caption to display." },
  { meta: "Foundations", title: "Spacing", description: "A four-pixel base grid." },
  { meta: "Color", title: "Neutral ramp", description: "Eleven steps and one accent pair." },
  { meta: "Motion", title: "Easing", description: "Damped springs for pointer feedback." },
  { meta: "Components", title: "Focus rings", description: "Visible in both themes." },
  { meta: "Accessibility", title: "Keyboard paths", description: "Every control reachable by Tab." },
];

export const threeDPreviews: Record<string, () => React.ReactElement> = {
  globe: () => (
    <div className="relative h-full w-full">
      <Globe
        className="min-h-0"
        ariaLabel="Global service regions"
        markers={previewMarkers}
        arcs={previewArcs}
        autoRotateSpeed={10}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background/70 to-transparent"
      />
    </div>
  ),
  "marquee-3d": () => (
    <div className="relative h-full w-full overflow-hidden bg-background">
      <Marquee3D
        className="min-h-0"
        items={previewCards.map((card) => (
          <Marquee3DCard
            key={card.title}
            meta={card.meta}
            title={card.title}
            description={card.description}
          />
        ))}
        columns={3}
        speed={30}
        tilt={16}
        rotate={-8}
        pauseOnHover={false}
        label="Design system guidance"
      />
    </div>
  ),
  "tilt-card-3d": () => (
    <div className="flex h-full w-full items-center justify-center bg-background p-4">
      <div style={{ perspective: "1100px" }}>
        <TiltCard3D
          className="w-[212px]"
          perspective={900}
          depth={1.25}
          glare={false}
          surfaceClassName="p-4 shadow-lg"
          style={{ transform: "rotateX(5deg) rotateY(-8deg)" }}
        >
          <TiltCard3DLayer depth={12}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-faint">
                Deploy preview
              </span>
              <span className="rounded-full border border-line px-1.5 py-0.5 text-[9px] font-medium text-muted">
                Ready
              </span>
            </div>
            <p className="mt-2 text-[17px] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Release health
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted">
              All checks passed across 12 regions.
            </p>
            <ul className="mt-2.5 space-y-1">
              {[
                ["Build", "24s"],
                ["Accessibility", "11s"],
              ].map(([label, time]) => (
                <li
                  key={label}
                  className="flex items-center justify-between text-[10px] text-muted"
                >
                  <span className="flex items-center gap-1.5">
                    <Check className="size-2.5 text-foreground" aria-hidden="true" />
                    {label}
                  </span>
                  <span className="font-mono text-[9px] text-faint">{time}</span>
                </li>
              ))}
            </ul>
          </TiltCard3DLayer>
          <TiltCard3DLayer
            depth={40}
            className="absolute -right-2 -top-2"
          >
            <span className="block rounded-full border border-line bg-surface px-2 py-0.5 text-[9px] font-medium text-foreground shadow-md">
              42 ms p95
            </span>
          </TiltCard3DLayer>
        </TiltCard3D>
      </div>
    </div>
  ),
};

const ringPreviewSlides = [
  (
    <div key="ring-preview-1" className="flex h-full w-full flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-faint">
          Deploy preview
        </span>
        <span className="rounded-full border border-line px-1.5 py-0.5 text-[8px] font-medium text-muted">
          Ready
        </span>
      </div>
      <div>
        <p className="text-[15px] font-medium leading-tight tracking-[-0.02em] text-foreground">
          Release health
        </p>
        <p className="mt-1 text-[10px] leading-4 text-muted">
          All checks passed across 12 regions.
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-[9px] text-muted">
        <Check className="size-2.5 text-foreground" aria-hidden="true" />
        <span>Build 24s</span>
        <span className="text-faint">·</span>
        <span>Types 6s</span>
      </div>
    </div>
  ),
  (
    <div key="ring-preview-2" className="flex h-full w-full flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-md">
      <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-faint">
        Edge analytics
      </span>
      <div>
        <p className="text-[22px] font-medium leading-none tracking-[-0.04em] text-foreground">
          1.84M
        </p>
        <p className="mt-1.5 text-[10px] text-muted">+12.4% from last week</p>
      </div>
      <div className="flex h-7 items-end gap-1" aria-hidden="true">
        {[38, 54, 46, 68, 60, 82, 76, 100].map((height, index) => (
          <span
            key={index}
            className="flex-1 rounded-t-[1px] bg-foreground"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  ),
  (
    <div key="ring-preview-3" className="flex h-full w-full flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-md">
      <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-faint">
        Reliability
      </span>
      <div>
        <p className="text-[22px] font-medium leading-none tracking-[-0.04em] text-foreground">
          99.98%
        </p>
        <p className="mt-1.5 text-[10px] text-muted">30-day uptime</p>
      </div>
      <div className="space-y-1.5">
        <div className="h-1 overflow-hidden rounded-full bg-soft">
          <span className="block h-full w-[94%] rounded-full bg-foreground" />
        </div>
        <p className="flex items-center gap-1 text-[9px] text-muted">
          <ShieldCheck className="size-2.5 text-foreground" aria-hidden="true" />
          32 min error budget left
        </p>
      </div>
    </div>
  ),
  (
    <div key="ring-preview-4" className="flex h-full w-full flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-md">
      <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-faint">
        Latency budget
      </span>
      <div>
        <p className="text-[22px] font-medium leading-none tracking-[-0.04em] text-foreground">
          42 ms
        </p>
        <p className="mt-1.5 text-[10px] text-muted">p95 across 12 regions</p>
      </div>
      <p className="text-[9px] text-faint">
        Within the 50 ms target for 6 weeks.
      </p>
    </div>
  ),
  (
    <div key="ring-preview-5" className="flex h-full w-full flex-col justify-between rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-md">
      <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-faint">
        Theme sync
      </span>
      <div>
        <p className="text-[15px] font-medium leading-tight tracking-[-0.02em] text-foreground">
          Neutral tokens
        </p>
        <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
          <span className="h-5 rounded-[3px] bg-foreground" />
          <span className="h-5 rounded-[3px] bg-muted" />
          <span className="h-5 rounded-[3px] bg-line-strong" />
          <span className="h-5 rounded-[3px] border border-line bg-soft" />
        </div>
      </div>
      <p className="flex items-center gap-1 text-[9px] text-muted">
        Shared light and dark
        <ChevronRight className="size-2.5" aria-hidden="true" />
      </p>
    </div>
  ),
];

threeDPreviews["ring-carousel"] = () => (
  <div className="flex h-full w-full items-center justify-center overflow-hidden bg-background p-2">
    <RingCarousel
      items={ringPreviewSlides}
      itemWidth={190}
      itemHeight={168}
      perspective={900}
      showControls={false}
      ariaLabel="Product highlights"
      labels={[
        "Release health",
        "Weekly requests",
        "Reliability",
        "Latency",
        "Neutral tokens",
      ]}
    />
  </div>
);


const explodedPreviewLayers: ExplodedLayer[] = [
  {
    id: "surface",
    label: "Surface",
    meta: "Dashboard",
    description: "Release health across every edge region.",
  },
  {
    id: "components",
    label: "Components",
    meta: "Primitives",
    description: "Buttons, inputs and toggles share one scale.",
  },
  {
    id: "tokens",
    label: "Tokens",
    meta: "Foundations",
    description: "Neutral ramp, type scale and a four-pixel grid.",
  },
  {
    id: "data",
    label: "Data",
    meta: "Analytics",
    description: "Seven days of edge traffic by region.",
  },
];

threeDPreviews["exploded-layers"] = () => (
  <div className="flex h-full w-full items-center justify-center bg-background p-1.5">
    <ExplodedLayers
      className="[&_[data-slot='exploded-layers-rail']]:hidden [&_[data-slot='exploded-layers-stage']]:h-[200px]"
      layers={explodedPreviewLayers}
      spacing={30}
      defaultOpen
      ariaLabel="Product architecture layers"
    />
  </div>
);
