import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Globe, type GlobeArc, type GlobeMarker } from "../src/components/globe";
import {
  Marquee3D,
  Marquee3DCard,
} from "../src/components/marquee-3d";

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

describe("Marquee3D", () => {
  it("renders duplicated columns with alternating directions and root props", () => {
    const ref = createRef<HTMLDivElement>();
    const items = [
      <Marquee3DCard key="a" title="Design tokens" meta="System" description="One scale for spacing, radius and type." />,
      <Marquee3DCard key="b" title="Accessible primitives" meta="Interaction" description="Keyboard paths and visible focus built in." />,
      <Marquee3DCard key="c" title="Motion guidelines" meta="Motion" description="Durations and easing shared across components." />,
    ];

    const { container } = render(
      <Marquee3D
        ref={ref}
        items={items}
        columns={3}
        speed={24}
        direction="down"
        tilt={30}
        rotate={40}
        pauseOnHover={false}
        data-testid="marquee"
        aria-label="Design system topics"
        className="custom-marquee"
      />
    );

    const root = screen.getByTestId("marquee");
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveAttribute("aria-label", "Design system topics");
    expect(root).toHaveClass("relative", "isolate", "h-full", "min-h-80", "w-full", "overflow-hidden", "custom-marquee");

    // Each item appears twice: the visible copy and the inert loop copy.
    expect(screen.getAllByText("Design tokens")).toHaveLength(2);
    expect(screen.getAllByText("Accessible primitives")).toHaveLength(2);
    expect(screen.getAllByText("Motion guidelines")).toHaveLength(2);

    const stage = root.querySelector<HTMLElement>("[data-slot='marquee-3d-stage']");
    expect(stage).not.toBeNull();
    expect(stage).toHaveAttribute("data-pause-hover", "false");
    expect(stage).toHaveClass("marquee-3d-mask");
    expect(stage?.style.perspective).toBe("var(--perspective, 1000px)");

    const tracks = [...root.querySelectorAll<HTMLElement>("[data-slot='marquee-3d-track']")];
    expect(tracks).toHaveLength(3);
    expect(tracks.map((track) => track.dataset.direction)).toEqual(["down", "up", "down"]);
    expect(tracks[0]).toHaveStyle({ animationDuration: "24s", animationDirection: "reverse" });
    expect(tracks[1]).toHaveStyle({ animationDirection: "normal" });

    for (const track of tracks) {
      const copies = [...track.children];
      expect(copies).toHaveLength(2);
      expect(copies[0]).not.toHaveAttribute("aria-hidden");
      expect(copies[0]).not.toHaveAttribute("inert");
      expect(copies[1]).toHaveAttribute("aria-hidden", "true");
      expect(copies[1]).toHaveAttribute("inert");
    }

    const wall = stage?.firstElementChild as HTMLElement;
    expect(wall.style.transform).toContain("rotateX(24deg)");
    expect(wall.style.transform).toContain("rotateZ(18deg)");
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("clamps inputs and derives column count from item count", () => {
    const items = [
      <Marquee3DCard key="a" title="Typography" />,
      <Marquee3DCard key="b" title="Color" />,
    ];

    const { container } = render(
      <Marquee3D items={items} columns={8} speed={1} tilt={-5} rotate={-30} />
    );

    const root = screen.getByRole("region", { name: "3D marquee" });
    expect(root.querySelectorAll("[data-slot='marquee-3d-track']")).toHaveLength(2);
    expect(root.querySelector("[data-slot='marquee-3d-track']")).toHaveStyle({
      animationDuration: "8s",
    });

    const wall = root.querySelector("[data-slot='marquee-3d-stage']")
      ?.firstElementChild as HTMLElement;
    expect(wall.style.transform).toContain("rotateX(0deg)");
    expect(wall.style.transform).toContain("rotateZ(-18deg)");
    expect(container.querySelectorAll("[data-slot='marquee-3d-track']")).toHaveLength(2);
  });

  it("keeps an empty marquee quiet", () => {
    const { container } = render(
      <Marquee3D items={[]} data-testid="empty-marquee" className="h-40" />
    );

    const root = screen.getByTestId("empty-marquee");
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveClass("relative", "isolate", "min-h-80", "h-40");
    expect(container.querySelector("[data-slot='marquee-3d-stage']")).toBeNull();
    expect(root.textContent).toBe("");
  });

  it("renders a static grid when reduced motion is preferred", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("prefers-reduced-motion"),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList
    );

    const { container } = render(
      <Marquee3D
        items={[
          <Marquee3DCard key="a" title="Spacing" description="A four-pixel base scale." />,
          <Marquee3DCard key="b" title="Radius" description="Three steps from small to pill." />,
        ]}
        columns={2}
        data-testid="reduced-marquee"
      />
    );

    const root = screen.getByTestId("reduced-marquee");
    expect(root).toHaveAttribute("data-reduced-motion", "true");
    expect(root).toHaveClass("overflow-y-auto", "min-h-80");
    expect(root.querySelector("[data-slot='marquee-3d-stage']")).toBeNull();
    expect(screen.getAllByText("Spacing")).toHaveLength(1);
    expect(screen.getAllByText("Radius")).toHaveLength(1);

    const grid = container.querySelector<HTMLElement>("[style*='grid-template-columns']");
    expect(grid?.style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
  });

  it("forwards ref and merges className on Marquee3DCard", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Marquee3DCard
        ref={ref}
        data-testid="card"
        meta="Foundations"
        title="Spacing scale"
        description="Space steps shared by every layout."
        className="custom-card"
      >
        <span>Detail</span>
      </Marquee3DCard>
    );

    const card = screen.getByTestId("card");
    expect(ref.current).toBe(card);
    expect(card).toHaveClass("rounded-[var(--radius-lg)]", "border", "border-line", "bg-surface", "custom-card");
    expect(screen.getByText("Foundations")).toBeInTheDocument();
    expect(screen.getByText("Spacing scale")).toBeInTheDocument();
    expect(screen.getByText("Detail")).toBeInTheDocument();
  });
});
