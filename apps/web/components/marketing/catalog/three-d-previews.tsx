"use client";

import * as React from "react";

import {
  Globe,
  Marquee3D,
  Marquee3DCard,
  type GlobeArc,
  type GlobeMarker,
} from "@elloraui/ui";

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
};
