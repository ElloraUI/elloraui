"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { GlobeCanvas } from "./globe-canvas";
import { GlobeFallback } from "./globe-fallback";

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
