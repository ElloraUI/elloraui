"use client";

import * as React from "react";

import { Globe, type GlobeArc, type GlobeMarker } from "@elloraui/ui";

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
};
