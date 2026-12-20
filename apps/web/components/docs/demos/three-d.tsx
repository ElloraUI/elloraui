"use client";

import * as React from "react";

import {
  Globe,
  Marquee3D,
  Marquee3DCard,
  TiltCard3D,
  TiltCard3DLayer,
  type GlobeArc,
  type GlobeMarker,
} from "@elloraui/ui";

const networkRegions: GlobeMarker[] = [
  {
    id: "fra",
    lat: 50.11,
    lng: 8.68,
    label: "Frankfurt",
    description: "Primary region · eu-central",
  },
  {
    id: "iad",
    lat: 38.95,
    lng: -77.45,
    label: "Ashburn",
    description: "Primary region · us-east",
  },
  {
    id: "sin",
    lat: 1.35,
    lng: 103.82,
    label: "Singapore",
    description: "Edge region · ap-southeast",
  },
  {
    id: "gru",
    lat: -23.55,
    lng: -46.63,
    label: "São Paulo",
    description: "Edge region · sa-east",
  },
  {
    id: "syd",
    lat: -33.87,
    lng: 151.21,
    label: "Sydney",
    description: "Edge region · ap-southeast",
  },
];

const networkRoutes: GlobeArc[] = [
  { from: "fra", to: "iad", label: "Transatlantic replication" },
  { from: "fra", to: "sin", label: "Europe to Asia traffic" },
  { from: "iad", to: "gru", label: "Americas replication" },
  { from: "sin", to: "syd", label: "Asia-Pacific edge link" },
];

const pacificRegions: GlobeMarker[] = [
  {
    id: "nrt",
    lat: 35.68,
    lng: 139.69,
    label: "Tokyo",
    description: "Primary region · ap-northeast",
  },
  {
    id: "icn",
    lat: 37.57,
    lng: 126.98,
    label: "Seoul",
    description: "Edge region · ap-northeast",
  },
  {
    id: "sin",
    lat: 1.35,
    lng: 103.82,
    label: "Singapore",
    description: "Edge region · ap-southeast",
  },
  {
    id: "syd",
    lat: -33.87,
    lng: 151.21,
    label: "Sydney",
    description: "Edge region · ap-southeast",
  },
];

const pacificRoutes: GlobeArc[] = [
  { from: "nrt", to: "sin", label: "Tokyo to Singapore" },
  { from: "nrt", to: "syd", label: "Tokyo to Sydney" },
  { from: "icn", to: "sin", label: "Seoul to Singapore" },
];

export function GlobeDefault() {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden bg-background">
      <Globe
        className="min-h-0"
        ariaLabel="Global service regions"
        markers={networkRegions}
        arcs={networkRoutes}
        autoRotateSpeed={8}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/85 to-transparent"
      />

      <div className="pointer-events-none absolute bottom-4 left-5 z-10 space-y-0.5">
        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Live network
        </p>
        <p className="text-sm font-medium tracking-[-0.01em] text-foreground">
          5 regions · 4 routes
        </p>
      </div>
    </div>
  );
}

export function GlobeFocused() {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden bg-background">
      <Globe
        className="min-h-0"
        ariaLabel="Asia-Pacific service regions"
        markers={pacificRegions}
        arcs={pacificRoutes}
        initialFocus={{ lat: 24, lng: 124 }}
        autoRotateSpeed={0}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/85 to-transparent"
      />

      <div className="pointer-events-none absolute bottom-4 left-5 z-10 space-y-0.5">
        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Asia-Pacific
        </p>
        <p className="text-sm font-medium tracking-[-0.01em] text-foreground">
          Drag to inspect the region
        </p>
      </div>
    </div>
  );
}

const guidanceCards = [
  {
    meta: "Foundations",
    title: "Type scale",
    description: "Six steps from caption to display, with line heights tuned per size.",
  },
  {
    meta: "Foundations",
    title: "Spacing rhythm",
    description: "A four-pixel base grid keeps layouts predictable at every breakpoint.",
  },
  {
    meta: "Color",
    title: "Neutral ramp",
    description: "Eleven steps from background to foreground and one inverted accent pair.",
  },
  {
    meta: "Motion",
    title: "Easing tokens",
    description: "Shared durations and a soft spring for pointer feedback, never linear tweens.",
  },
  {
    meta: "Components",
    title: "Focus rings",
    description: "A two-pixel ring offset from the control, legible in both themes.",
  },
  {
    meta: "Components",
    title: "Reduced motion",
    description: "Continuous effects stop and hold their static state when the OS asks.",
  },
  {
    meta: "Patterns",
    title: "Empty states",
    description: "One clear next action instead of a paragraph of apology.",
  },
  {
    meta: "Patterns",
    title: "Progressive disclosure",
    description: "Reveal advanced settings when they matter and keep primary paths short.",
  },
  {
    meta: "Content",
    title: "Action labels",
    description: "Start with a verb and name the object so buttons read out of context.",
  },
  {
    meta: "Content",
    title: "Error messages",
    description: "Say what happened, why it matters and what the person can do next.",
  },
  {
    meta: "Accessibility",
    title: "Keyboard order",
    description: "Tab order follows the reading order on every viewport size.",
  },
  {
    meta: "Accessibility",
    title: "Touch targets",
    description: "At least forty-four pixels on coarse pointers, with room between actions.",
  },
];

export function Marquee3DDefault() {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden bg-background">
      <Marquee3D
        className="min-h-0"
        items={guidanceCards.slice(0, 9).map((card) => (
          <Marquee3DCard key={card.title} {...card} />
        ))}
        columns={3}
        speed={36}
        direction="up"
        tilt={16}
        rotate={-8}
        label="Design system guidance"
      />
    </div>
  );
}

export function Marquee3DReverse() {
  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden bg-background">
      <Marquee3D
        className="min-h-0"
        items={guidanceCards.map((card) => (
          <Marquee3DCard key={card.title} {...card} />
        ))}
        columns={4}
        speed={48}
        direction="down"
        tilt={20}
        rotate={6}
        label="Design system guidance, reversed columns"
      />
    </div>
  );
}

const requestBars = [34, 42, 38, 56, 48, 66, 60, 78, 70, 88, 82, 100];

export function TiltCard3DDefault() {
  return (
    <div className="relative flex h-full min-h-[320px] w-full items-center justify-center overflow-hidden bg-background px-6 py-4">
      <div className="flex w-full max-w-[348px] flex-col items-center gap-4">
        <TiltCard3D className="w-full" surfaceClassName="p-5 sm:p-6">
          <TiltCard3DLayer depth={14}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
                  Edge analytics
                </p>
                <h3 className="mt-1.5 text-[17px] font-medium leading-6 tracking-[-0.015em] text-foreground">
                  Weekly requests
                </h3>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2 py-1 text-[10px] font-medium text-muted">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-foreground"
                />
                Live
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[32px] font-medium leading-none tracking-[-0.04em] text-foreground">
                  1.84M
                </p>
                <p className="mt-1.5 text-xs text-muted">
                  +12.4% from last week
                </p>
              </div>
              <p className="pb-0.5 text-right text-[10px] leading-4 text-faint">
                12 regions
                <br />
                99.98% uptime
              </p>
            </div>
          </TiltCard3DLayer>

          <TiltCard3DLayer depth={26} className="mt-5">
            <div
              aria-hidden="true"
              className="flex h-16 items-end gap-1.5 rounded-[var(--radius-md)] border border-line bg-soft px-3 pb-2.5 pt-3"
            >
              {requestBars.map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t-[2px] bg-foreground"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </TiltCard3DLayer>

          <TiltCard3DLayer
            depth={10}
            className="mt-4 flex items-center justify-between gap-4 text-xs"
          >
            <span className="text-faint">Last 7 days · 12 regions</span>
            <a
              href="#props"
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              View report
            </a>
          </TiltCard3DLayer>

          <TiltCard3DLayer
            depth={48}
            className="absolute -right-3 top-20"
          >
            <div className="rounded-[var(--radius-md)] border border-line bg-surface px-3 py-2 shadow-md">
              <p className="text-[10px] text-faint">p95 latency</p>
              <p className="text-sm font-medium tracking-[-0.01em] text-foreground">
                42 ms
              </p>
            </div>
          </TiltCard3DLayer>
        </TiltCard3D>

        <p className="max-w-[320px] text-center text-xs leading-5 text-faint">
          Move the pointer across the card. The panel, chart and latency chip
          lift at separate depths.
        </p>
      </div>
    </div>
  );
}
