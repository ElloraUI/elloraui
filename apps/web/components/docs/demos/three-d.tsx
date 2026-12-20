"use client";

import * as React from "react";

import {
  Globe,
  Marquee3D,
  Marquee3DCard,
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
