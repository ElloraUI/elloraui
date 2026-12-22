import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  GlobeArcs,
  type GlobeArcsArc,
  type GlobeArcsMarker,
} from "../src/components/globe-arcs";
import {
  greatCircleAngle,
  greatCircleArcPoint,
  greatCircleArcPoints,
  greatCircleDistanceKm,
  greatCirclePoint,
  latLngToUnitVector,
  normalizeLongitude,
  solarDirection,
  subsolarPoint,
  unitVectorToLatLng,
} from "../src/components/globe-arcs-math";

const arcs: GlobeArcsArc[] = [
  {
    from: { name: "Frankfurt", lat: 50.11, lng: 8.68 },
    to: { name: "Ashburn", lat: 39.04, lng: -77.49 },
    label: "Primary backbone",
    latencyMs: 86,
  },
  {
    from: { name: "Frankfurt", lat: 50.11, lng: 8.68 },
    to: { name: "Singapore", lat: 1.36, lng: 103.99 },
    latencyMs: 154.4,
  },
];

const markers: GlobeArcsMarker[] = [
  {
    id: "fra",
    lat: 50.11,
    lng: 8.68,
    label: "Frankfurt",
    description: "Core PoP",
  },
  {
    id: "iad",
    lat: 39.04,
    lng: -77.49,
    label: "Ashburn",
    description: "US East hub",
  },
];

describe("great-circle math", () => {
  it("maps lat/lng into the globe coordinate frame on the unit sphere", () => {
    const origin = latLngToUnitVector(0, 0);
    expect(origin[0]).toBeCloseTo(1, 6);
    expect(origin[1]).toBeCloseTo(0, 6);
    expect(origin[2]).toBeCloseTo(0, 6);

    const north = latLngToUnitVector(90, 0);
    expect(north[1]).toBeCloseTo(1, 6);

    const point = latLngToUnitVector(37.77, -122.42);
    expect(Math.hypot(point[0], point[1], point[2])).toBeCloseTo(1, 6);

    const roundTrip = unitVectorToLatLng(latLngToUnitVector(37.77, -122.42));
    expect(roundTrip.lat).toBeCloseTo(37.77, 4);
    expect(roundTrip.lng).toBeCloseTo(-122.42, 4);
  });

  it("interpolates shortest great-circle paths and raised arcs", () => {
    const from = { lat: 0, lng: 0 };
    const to = { lat: 0, lng: 90 };

    expect(greatCircleAngle(from, to)).toBeCloseTo(Math.PI / 2, 6);
    expect(greatCircleDistanceKm(from, to)).toBeGreaterThan(9900);
    expect(greatCircleDistanceKm(from, to)).toBeLessThan(10100);

    const midpoint = greatCirclePoint(from, to, 0.5);
    expect(Math.hypot(midpoint[0], midpoint[1], midpoint[2])).toBeCloseTo(1, 6);
    expect(midpoint[0]).toBeCloseTo(Math.SQRT1_2, 4);
    expect(midpoint[1]).toBeCloseTo(0, 6);
    expect(midpoint[2]).toBeCloseTo(-Math.SQRT1_2, 4);

    const start = greatCirclePoint(from, to, 0);
    expect(start[0]).toBeCloseTo(1, 6);
    const end = greatCirclePoint(from, to, 1);
    expect(end[2]).toBeCloseTo(-1, 6);

    const points = greatCircleArcPoints(from, to, 8, 0.1);
    expect(points).toHaveLength(9);
    const startRadius = Math.hypot(...points[0]);
    const midRadius = Math.hypot(...points[4]);
    expect(startRadius).toBeCloseTo(1.006, 5);
    expect(midRadius).toBeCloseTo(1.106, 5);

    const midpointLift = greatCircleArcPoint(from, to, 0.5, 0.1);
    expect(Math.hypot(...midpointLift)).toBeCloseTo(1.106, 5);
  });

  it("handles coincident and antipodal endpoints without NaN", () => {
    const same = { lat: 12, lng: 34 };
    const samePoint = greatCirclePoint(same, same, 0.5);
    expect(samePoint.every(Number.isFinite)).toBe(true);
    expect(greatCircleAngle(same, same)).toBe(0);

    const antipodal = greatCirclePoint(
      { lat: 0, lng: 0 },
      { lat: 0, lng: 180 },
      0.5
    );
    expect(antipodal.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...antipodal)).toBeCloseTo(1, 5);
  });

  it("wraps longitudes and clears invalid input to safe defaults", () => {
    expect(normalizeLongitude(190)).toBeCloseTo(-170, 6);
    expect(normalizeLongitude(-540)).toBeCloseTo(-180, 6);
    expect(normalizeLongitude(Number.NaN)).toBe(0);

    const point = latLngToUnitVector(Number.NaN, Number.POSITIVE_INFINITY);
    expect(point[0]).toBeCloseTo(1, 6);
    expect(point[1]).toBeCloseTo(0, 6);
    expect(point[2]).toBeCloseTo(0, 6);
  });

  it("computes the subsolar point and solar direction for UTC dates", () => {
    const juneSolstice = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
    const june = subsolarPoint(juneSolstice);
    expect(june.lat).toBeGreaterThan(22);
    expect(june.lat).toBeLessThan(24.5);
    expect(june.lng).toBeCloseTo(0, 5);

    const decemberSolstice = new Date(Date.UTC(2026, 11, 21, 12, 0, 0));
    const december = subsolarPoint(decemberSolstice);
    expect(december.lat).toBeLessThan(-22);
    expect(december.lat).toBeGreaterThan(-24.5);

    const equinox = new Date(Date.UTC(2026, 2, 20, 12, 0, 0));
    expect(Math.abs(subsolarPoint(equinox).lat)).toBeLessThan(3);

    expect(subsolarPoint(new Date(Date.UTC(2026, 5, 21, 6, 0, 0))).lng).toBeCloseTo(90, 5);
    expect(subsolarPoint(new Date(Date.UTC(2026, 5, 21, 18, 0, 0))).lng).toBeCloseTo(-90, 5);

    const direction = solarDirection(juneSolstice);
    expect(direction.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...direction)).toBeCloseTo(1, 6);
    const expected = latLngToUnitVector(june.lat, june.lng);
    expect(direction[0]).toBeCloseTo(expected[0], 6);
    expect(direction[1]).toBeCloseTo(expected[1], 6);
    expect(direction[2]).toBeCloseTo(expected[2], 6);

    expect(subsolarPoint(new Date("not-a-date"))).toEqual({ lat: 0, lng: 0 });
  });
});

describe("GlobeArcs", () => {
  it("renders arcs, pulsing markers, route tooltips and root props", () => {
    const ref = createRef<HTMLDivElement>();
    const onMarkerClick = vi.fn();

    render(
      <GlobeArcs
        ref={ref}
        data-testid="network"
        className="custom-network"
        ariaLabel="Edge network"
        arcs={arcs}
        markers={markers}
        date={new Date(Date.UTC(2026, 5, 21, 12, 0, 0))}
        autoRotate={false}
        arcColor="#7dd3fc"
        showAtmosphere={false}
        initialFocus={{ lat: 30, lng: -40 }}
        onMarkerClick={onMarkerClick}
      />
    );

    const root = screen.getByTestId("network");
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("role", "group");
    expect(root).toHaveAttribute("aria-label", "Edge network");
    expect(root).toHaveClass(
      "relative",
      "isolate",
      "h-full",
      "min-h-64",
      "w-full",
      "custom-network"
    );
    expect(root.style.getPropertyValue("--globe-arc")).toBe("#7dd3fc");

    expect(root.querySelector("div[aria-hidden='true'] svg")).not.toBeNull();

    const summary = root.querySelector("ul.sr-only");
    expect(summary?.querySelectorAll("li")).toHaveLength(4);
    expect(summary?.textContent).toContain("Frankfurt — Core PoP");
    expect(summary?.textContent).toContain(
      "Frankfurt → Ashburn — Primary backbone · 86 ms"
    );
    expect(summary?.textContent).toContain("Frankfurt → Singapore — 154 ms");

    const markerButton = root.querySelector<HTMLButtonElement>(
      "button[aria-label='Frankfurt, Core PoP']"
    );
    expect(markerButton).not.toBeNull();
    expect(markerButton).toHaveAttribute("aria-hidden", "true");
    expect(markerButton?.tabIndex).toBe(-1);
    expect(markerButton?.querySelector(".animate-ping")).not.toBeNull();

    fireEvent.click(markerButton!);
    expect(onMarkerClick).toHaveBeenCalledTimes(1);
    expect(onMarkerClick).toHaveBeenCalledWith(markers[0]);

    const routeButton = root.querySelector<HTMLButtonElement>(
      "button[aria-label='Frankfurt → Ashburn, Primary backbone · 86 ms']"
    );
    expect(routeButton).not.toBeNull();
    expect(routeButton).toHaveAttribute("aria-hidden", "true");
    expect(routeButton?.tabIndex).toBe(-1);
    expect(routeButton?.className).toContain("cursor-help");

    const canvas = root.querySelector("canvas");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass("opacity-0");
  });

  it("derives unique city markers from arc endpoints when markers are omitted", () => {
    const { rerender } = render(
      <GlobeArcs
        data-testid="derived"
        arcs={arcs}
        autoRotate={false}
      />
    );

    const root = screen.getByTestId("derived");
    expect(
      root.querySelectorAll("button[aria-label]:not(.cursor-help)")
    ).toHaveLength(3);
    expect(root.querySelector("ul.sr-only")?.querySelectorAll("li")).toHaveLength(5);
    expect(
      root.querySelector("button[aria-label='Singapore']")
    ).not.toBeNull();

    rerender(
      <GlobeArcs
        data-testid="derived"
        arcs={arcs}
        markers={[]}
        showTooltips={false}
        autoRotate={false}
      />
    );

    const updated = screen.getByTestId("derived");
    expect(updated.querySelectorAll("button")).toHaveLength(0);
    expect(updated.querySelector("ul.sr-only")?.querySelectorAll("li")).toHaveLength(2);
    expect(updated.textContent).toContain("Frankfurt → Ashburn");
    expect(updated.textContent).toContain("Primary backbone");
  });

  it("keeps an empty network quiet and accepts string dates", () => {
    const { container } = render(
      <GlobeArcs
        data-testid="empty-network"
        date="2026-12-21T12:00:00Z"
        className="h-72"
      />
    );

    const root = screen.getByTestId("empty-network");
    expect(root).toHaveAttribute("aria-label", "Interactive network globe");
    expect(root.querySelector("ul.sr-only")).toBeNull();
    expect(root.querySelectorAll("button")).toHaveLength(0);
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });
});
