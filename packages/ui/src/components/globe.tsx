"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { GlobeCanvas } from "./globe-canvas";

/** A point on the globe rendered as an interactive marker. */
export interface GlobeMarker {
  /** Stable id used by arcs to reference this marker. */
  id?: string;
  /** Latitude in degrees, -90 to 90. */
  lat: number;
  /** Longitude in degrees, -180 to 180. */
  lng: number;
  /** Short visible label. */
  label: string;
  /** Optional supporting line shown in the tooltip and read by screen readers. */
  description?: string;
  /** Optional destination. Renders the marker as a link when provided. */
  href?: string;
}

/** A raised arc between two markers or coordinates. */
export interface GlobeArc {
  /** Marker id or `[lat, lng]` tuple where the arc starts. */
  from: string | [number, number];
  /** Marker id or `[lat, lng]` tuple where the arc ends. */
  to: string | [number, number];
  /** Optional accessible description of the connection. */
  label?: string;
}

export interface GlobeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Markers pinned to the surface with labels and tooltips. */
  markers?: GlobeMarker[];
  /** Raised connection arcs between markers or coordinate pairs. */
  arcs?: GlobeArc[];
  /** Auto-rotation speed in degrees per second. `0` disables auto-rotation. */
  autoRotateSpeed?: number;
  /** Latitude/longitude that starts facing the camera. */
  initialFocus?: { lat: number; lng: number };
  /** Base path served for the locally hosted Earth textures. */
  textureBasePath?: string;
  /** Accessible name for the globe group. */
  ariaLabel?: string;
  /** Show the soft fresnel atmosphere and limb light. */
  showAtmosphere?: boolean;
  /** Called when a visible marker is activated. */
  onMarkerClick?: (marker: GlobeMarker) => void;
  /** Additional classes merged onto the root element. */
  className?: string;
}

const EMPTY_MARKERS: GlobeMarker[] = [];
const EMPTY_ARCS: GlobeArc[] = [];
const DEFAULT_FOCUS = { lat: 18, lng: 0 };

function GlobeFallback() {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const oceanId = `globe-ocean-${uid}`;
  const clipId = `globe-clip-${uid}`;

  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center p-6">
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id={oceanId} cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor="var(--globe-land)" stopOpacity="0.5" />
            <stop offset="48%" stopColor="var(--globe-ocean)" stopOpacity="0.96" />
            <stop offset="100%" stopColor="var(--globe-ocean)" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="100" cy="100" r="70" />
          </clipPath>
        </defs>

        <circle
          cx="100"
          cy="100"
          r="74"
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <circle cx="100" cy="100" r="70" fill={`url(#${oceanId})`} />

        <g
          clipPath={`url(#${clipId})`}
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        >
          <ellipse cx="100" cy="100" rx="70" ry="24" />
          <ellipse cx="100" cy="100" rx="70" ry="48" />
          <ellipse cx="100" cy="100" rx="24" ry="70" />
          <ellipse cx="100" cy="100" rx="48" ry="70" />
        </g>

        <g
          clipPath={`url(#${clipId})`}
          fill="var(--globe-land)"
          fillOpacity="0.78"
        >
          <path d="M60 60c8-6 20-5 27 2 5 5 4 13-2 18-4 5-7 13-12 13-6-1-8-9-13-15-5-6-4-13 0-18Z" />
          <path d="M97 43c6-2 12 2 10 8-4 4-10 3-13-1-1-2 0-5 3-7Z" />
          <path d="M80 100c6-2 12 3 12 10-2 9-6 19-10 24-5-5-7-15-6-24 1-5 2-9 4-10Z" />
          <path d="M98 66c6-4 14-2 17 3-2 5-9 6-14 5-4-2-5-5-3-8Z" />
          <path d="M100 77c8-2 14 4 16 14 0 11-6 22-12 27-5-7-9-19-8-29 0-6 1-10 4-12Z" />
          <path d="M113 61c12-4 28 0 36 8 6 8 1 18-9 22-8 2-14-2-20-4-6-2-10-8-8-14 0-5 0-9 1-12Z" />
          <path d="M126 87c4 2 6 8 2 12-4-2-6-8-2-12Z" />
          <path d="M136 98c6 0 10 4 8 8-4 2-8-2-10-4l2-4Z" />
          <path d="M148 77c4 2 4 8 0 10-2-4-2-8 0-10Z" />
          <path d="M139 111c8-2 16 2 16 10-4 6-12 6-18 2-2-4 0-10 2-12Z" />
        </g>

        <circle
          cx="100"
          cy="100"
          r="70"
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}

/**
 * Globe — a textured, interactive Earth with drag inertia, auto-rotation,
 * markers and arcs. The WebGL scene lazy-loads `three` and the local Earth
 * textures when the component is visible; a static SVG globe renders behind
 * it while loading and stays as the fallback when WebGL is unavailable.
 *
 * The component fills its parent. Give the parent an explicit height.
 */
export const Globe = React.forwardRef<HTMLDivElement, GlobeProps>(
  function Globe(
    {
      markers = EMPTY_MARKERS,
      arcs = EMPTY_ARCS,
      autoRotateSpeed = 8,
      initialFocus = DEFAULT_FOCUS,
      textureBasePath = "/globe",
      ariaLabel = "Interactive globe",
      showAtmosphere = true,
      onMarkerClick,
      className,
      ...props
    },
    ref
  ) {
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const [ready, setReady] = React.useState(false);

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [ref]
    );

    return (
      <div
        ref={setRootRef}
        role="group"
        aria-label={ariaLabel}
        className={cn(
          "relative isolate h-full min-h-64 w-full overflow-hidden",
          className
        )}
        {...props}
      >
        <GlobeFallback />

        {!ready && markers.length > 0 ? (
          <ul className="sr-only">
            {markers.map((marker, index) => (
              <li key={marker.id ?? `${marker.label}-${index}`}>
                {marker.label}
                {marker.description ? ` — ${marker.description}` : ""}
              </li>
            ))}
          </ul>
        ) : null}

        <GlobeCanvas
          markers={markers}
          arcs={arcs}
          autoRotateSpeed={autoRotateSpeed}
          initialFocus={initialFocus}
          textureBasePath={textureBasePath}
          showAtmosphere={showAtmosphere}
          onMarkerClick={onMarkerClick}
          onReadyChange={setReady}
        />
      </div>
    );
  }
);
