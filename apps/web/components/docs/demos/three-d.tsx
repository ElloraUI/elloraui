"use client";

import * as React from "react";

import {
  Globe,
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
