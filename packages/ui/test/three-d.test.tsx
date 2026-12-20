import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Globe, type GlobeArc, type GlobeMarker } from "../src/components/globe";

const markers: GlobeMarker[] = [
  {
    id: "fra",
    lat: 50.11,
    lng: 8.68,
    label: "Frankfurt",
    description: "Primary region",
  },
  {
    id: "iad",
    lat: 38.95,
    lng: -77.45,
    label: "Ashburn",
    href: "/status/ashburn",
  },
];

const arcs: GlobeArc[] = [
  { from: "fra", to: "iad", label: "Primary replication" },
];

describe("Globe", () => {
  it("renders the static fallback, accessible marker summary and root props", () => {
    const ref = createRef<HTMLDivElement>();
    const onMarkerClick = vi.fn();

    render(
      <Globe
        ref={ref}
        data-testid="globe"
        className="custom-globe"
        markers={markers}
        arcs={arcs}
        ariaLabel="Service regions"
        autoRotateSpeed={12}
        initialFocus={{ lat: 30, lng: -40 }}
        showAtmosphere={false}
        onMarkerClick={onMarkerClick}
      />
    );

    const globe = screen.getByTestId("globe");

    expect(ref.current).toBe(globe);
    expect(globe).toHaveAttribute("role", "group");
    expect(globe).toHaveAttribute("aria-label", "Service regions");
    expect(globe).toHaveClass("relative", "isolate", "h-full", "w-full", "custom-globe");

    const fallback = globe.querySelector("div[aria-hidden='true']");
    expect(fallback?.querySelector("svg")).not.toBeNull();

    const summary = globe.querySelector("ul.sr-only");
    expect(summary?.querySelectorAll("li")).toHaveLength(2);
    expect(summary?.textContent).toContain("Frankfurt — Primary region");
    expect(summary?.textContent).toContain("Ashburn");

    const markerButton = globe.querySelector<HTMLButtonElement>(
      "button[aria-label='Frankfurt, Primary region']"
    );
    expect(markerButton).not.toBeNull();
    expect(markerButton).toHaveAttribute("aria-hidden", "true");
    expect(markerButton?.tabIndex).toBe(-1);

    fireEvent.click(markerButton!);
    expect(onMarkerClick).toHaveBeenCalledTimes(1);
    expect(onMarkerClick).toHaveBeenCalledWith(markers[0]);

    const markerLink = globe.querySelector<HTMLAnchorElement>(
      "a[href='/status/ashburn']"
    );
    expect(markerLink).not.toBeNull();
    expect(markerLink).toHaveAttribute("aria-hidden", "true");

    const canvas = globe.querySelector("canvas");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas).toHaveClass("opacity-0");
  });

  it("keeps an empty state quiet when no markers are provided", () => {
    const { container } = render(
      <Globe data-testid="empty-globe" className="h-72" />
    );

    const globe = screen.getByTestId("empty-globe");
    expect(globe).toHaveAttribute("aria-label", "Interactive globe");
    expect(container.querySelector("ul.sr-only")).toBeNull();
    expect(globe.querySelectorAll("button")).toHaveLength(0);
  });
});
