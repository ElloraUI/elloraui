"use client";

import * as React from "react";

import { cn } from "../lib/cn";

import type { GlobeArc, GlobeMarker } from "./globe";
import { GlobeCanvas } from "./globe-canvas";
import { GlobeFallback } from "./globe-fallback";
import { solarDirection, type Vec3Tuple } from "./globe-arcs-math";

/** A city or network node used as an arc endpoint. */
export interface GlobeArcsCity {
  /** Human-readable city name. */
  name: string;
  /** Latitude in degrees, -90 to 90. */
  lat: number;
  /** Longitude in degrees, -180 to 180. */
  lng: number;
}

/** A great-circle connection between two cities. */
export interface GlobeArcsArc {
  /** Origin city. */
  from: GlobeArcsCity;
  /** Destination city. */
  to: GlobeArcsCity;
  /** Optional short route note shown under the city pair in the tooltip. */
  label?: string;
  /** Optional one-way latency in milliseconds, shown in the tooltip. */
  latencyMs?: number;
}

/** A point on the globe rendered as a pulsing interactive marker. */
export interface GlobeArcsMarker {
  /** Stable id used by links and callbacks. */
  id?: string;
  /** Latitude in degrees, -90 to 90. */
  lat: number;
  /** Longitude in degrees, -180 to 180. */
  lng: number;
  /** Short visible label, usually the city name. */
  label: string;
  /** Optional supporting line shown in the tooltip and read by screen readers. */
  description?: string;
  /** Optional destination. Renders the marker as a link when provided. */
  href?: string;
}

export interface GlobeArcsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Great-circle routes drawn between typed city pairs. */
  arcs?: GlobeArcsArc[];
  /**
   * Pulsing city markers. When omitted, one marker is derived for every
   * unique city appearing in `arcs`. Pass an empty array to hide markers.
   */
  markers?: GlobeArcsMarker[];
  /**
   * Instant used to place the day/night terminator across the Earth.
   * Defaults to the current time when mounted.
   */
  date?: Date | string | number;
  /** Continue slow auto-rotation after interaction. Defaults to true. */
  autoRotate?: boolean;
  /**
   * Colour for arcs, the traveling pulse and marker ping rings. Accepts any
   * CSS colour, token or `light-dark()` pair. Defaults to `--globe-arc`.
   */
  arcColor?: string;
  /**
   * Show hover/focus tooltips with route names and latency on arc midpoints.
   * Defaults to true.
   */
  showTooltips?: boolean;
  /** Base path served for the locally hosted Earth textures. */
  textureBasePath?: string;
  /** Accessible name for the globe group. */
  ariaLabel?: string;
  /** Show the soft fresnel atmosphere and limb light. Defaults to true. */
  showAtmosphere?: boolean;
  /** Latitude/longitude that starts facing the camera. */
  initialFocus?: { lat: number; lng: number };
  /** Called when a visible marker is activated. */
  onMarkerClick?: (marker: GlobeArcsMarker) => void;
  /** Additional classes merged onto the root element. */
  className?: string;
}

const EMPTY_ARCS: GlobeArcsArc[] = [];
const DEFAULT_FOCUS = { lat: 18, lng: 0 };
const AUTO_ROTATE_SPEED = 6;

interface GlobeTooltip {
  label: string;
  detail?: string;
}

function deriveMarkers(arcs: GlobeArcsArc[]): GlobeArcsMarker[] {
  const seen = new Set<string>();
  const markers: GlobeArcsMarker[] = [];

  const add = (city: GlobeArcsCity) => {
    if (!city || typeof city.name !== "string") return;
    const name = city.name.trim();
    if (!name) return;
    const key = `${name}@${city.lat},${city.lng}`;
    if (seen.has(key)) return;
    seen.add(key);
    markers.push({
      id: key,
      label: name,
      lat: city.lat,
      lng: city.lng,
    });
  };

  for (const arc of arcs) {
    if (!arc) continue;
    add(arc.from);
    add(arc.to);
  }

  return markers;
}

function formatLatency(latencyMs: number | undefined): string | null {
  if (typeof latencyMs !== "number" || !Number.isFinite(latencyMs)) {
    return null;
  }
  return `${Math.max(0, Math.round(latencyMs))} ms`;
}

function buildTooltips(arcs: GlobeArcsArc[]): GlobeTooltip[] {
  return arcs.map((arc) => {
    const fromName = arc?.from?.name?.trim() || "Origin";
    const toName = arc?.to?.name?.trim() || "Destination";
    const note = typeof arc?.label === "string" ? arc.label.trim() : "";
    const latency = formatLatency(arc?.latencyMs);
    const detail = [note, latency].filter(Boolean).join(" · ");
    return {
      label: `${fromName} → ${toName}`,
      ...(detail ? { detail } : {}),
    };
  });
}

/**
 * GlobeArcs — the interactive Earth extended with a live edge network.
 *
 * Great-circle arcs follow the shortest path over the sphere with a soft
 * traveling pulse, pulsing city markers sit on the surface, and the
 * day/night terminator is computed from `date` so the lit hemisphere matches
 * the instant you pass in. Drag inertia, auto-rotation that waits for
 * interaction to settle, off-screen pausing, reduced-motion handling and
 * local textures are shared with `Globe`.
 *
 * The component fills its parent. Give the parent an explicit height.
 */
export const GlobeArcs = React.forwardRef<HTMLDivElement, GlobeArcsProps>(
  function GlobeArcs(
    {
      arcs = EMPTY_ARCS,
      markers,
      date,
      autoRotate = true,
      arcColor,
      showTooltips = true,
      textureBasePath = "/globe",
      ariaLabel = "Interactive network globe",
      showAtmosphere = true,
      initialFocus = DEFAULT_FOCUS,
      onMarkerClick,
      className,
      style,
      ...props
    },
    ref
  ) {
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const fallbackDateRef = React.useRef<Date | null>(null);
    fallbackDateRef.current ??= new Date();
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

    const resolvedMarkers = React.useMemo(
      () => markers ?? deriveMarkers(arcs),
      [arcs, markers]
    );

    const canvasArcs = React.useMemo<GlobeArc[]>(
      () =>
        arcs.map((arc) => ({
          from: [arc.from.lat, arc.from.lng],
          to: [arc.to.lat, arc.to.lng],
          ...(arc.label ? { label: arc.label } : {}),
        })),
      [arcs]
    );

    const routeSummary = React.useMemo(() => buildTooltips(arcs), [arcs]);
    const tooltips = showTooltips ? routeSummary : undefined;

    const sunDirection = React.useMemo<Vec3Tuple>(() => {
      const fallback = fallbackDateRef.current ?? new Date();
      if (date === undefined) return solarDirection(fallback);
      const parsed = date instanceof Date ? date : new Date(date);
      const valid = Number.isFinite(parsed.getTime());
      return solarDirection(valid ? parsed : fallback);
    }, [date]);

    const mergedStyle = arcColor
      ? ({
          ...style,
          "--globe-arc": arcColor,
        } as React.CSSProperties)
      : style;

    return (
      <div
        ref={setRootRef}
        role="group"
        aria-label={ariaLabel}
        className={cn(
          "relative isolate h-full min-h-64 w-full overflow-hidden",
          className
        )}
        style={mergedStyle}
        {...props}
      >
        <GlobeFallback />

        {!ready && (resolvedMarkers.length > 0 || arcs.length > 0) ? (
          <ul className="sr-only">
            {resolvedMarkers.map((marker, index) => (
              <li key={marker.id ?? `${marker.label}-${index}`}>
                {marker.label}
                {marker.description ? ` — ${marker.description}` : ""}
              </li>
            ))}
            {routeSummary.map((tip, index) => (
              <li key={`route-${tip.label}-${index}`}>
                {tip.label}
                {tip.detail ? ` — ${tip.detail}` : ""}
              </li>
            ))}
          </ul>
        ) : null}

        <GlobeCanvas
          markers={resolvedMarkers as GlobeMarker[]}
          arcs={canvasArcs}
          arcRenderMode="great-circle"
          arcTooltips={tooltips}
          arcColor={arcColor}
          sunDirection={sunDirection}
          pulseMarkers
          autoRotateSpeed={autoRotate ? AUTO_ROTATE_SPEED : 0}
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
