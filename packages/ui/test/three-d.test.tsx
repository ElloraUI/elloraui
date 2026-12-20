import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Globe, type GlobeArc, type GlobeMarker } from "../src/components/globe";
import {
  Marquee3D,
  Marquee3DCard,
} from "../src/components/marquee-3d";
import {
  TiltCard3D,
  TiltCard3DLayer,
} from "../src/components/tilt-card-3d";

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

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockFrames() {
  const queue: FrameRequestCallback[] = [];
  vi.stubGlobal(
    "requestAnimationFrame",
    (callback: FrameRequestCallback) => {
      queue.push(callback);
      return queue.length;
    }
  );
  vi.stubGlobal("cancelAnimationFrame", () => {});
  let time = performance.now();

  return {
    queue,
    flush(limit = 400) {
      let count = 0;
      while (queue.length > 0 && count < limit) {
        const callback = queue.shift()!;
        time += 16;
        act(() => {
          callback(time);
        });
        count += 1;
      }
      return count;
    },
  };
}

function firePointer(
  element: Element,
  type: string,
  init: MouseEventInit & {
    pointerType?: string;
    pointerId?: number;
    isPrimary?: boolean;
  } = {}
) {
  const {
    pointerType = "mouse",
    pointerId = 1,
    isPrimary = true,
    ...eventInit
  } = init;
  const event = new MouseEvent(type, {
    bubbles: type !== "pointerenter" && type !== "pointerleave",
    cancelable: true,
    ...eventInit,
  });
  Object.defineProperties(event, {
    pointerType: { value: pointerType },
    pointerId: { value: pointerId },
    isPrimary: { value: isPrimary },
  });
  fireEvent(element, event);
  return event;
}

function stubRect(element: HTMLElement, width = 200, height = 100) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: width,
    bottom: height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect);
}

function transformValues(surface: HTMLElement) {
  const match = surface.style.transform.match(
    /rotateX\(([-0-9.]+)deg\) rotateY\(([-0-9.]+)deg\) scale\(([-0-9.]+)\)/
  );
  if (!match) throw new Error(`Unexpected transform: ${surface.style.transform}`);
  return {
    rotateX: Number(match[1]),
    rotateY: Number(match[2]),
    scale: Number(match[3]),
  };
}

describe("TiltCard3D", () => {
  it("forwards root props, applies layer depth and renders optional glare", () => {
    const ref = createRef<HTMLDivElement>();
    const layerRef = createRef<HTMLDivElement>();

    const { rerender } = render(
      <TiltCard3D
        ref={ref}
        data-testid="tilt3d"
        className="custom-root"
        surfaceClassName="custom-surface"
        perspective={1400}
        depth={1.5}
        maxTilt={30}
        scale={2}
        glareColor="var(--globe-atmosphere)"
      >
        <TiltCard3DLayer ref={layerRef} depth={24} data-testid="layer">
          <span>Release overview</span>
        </TiltCard3DLayer>
      </TiltCard3D>
    );

    const root = screen.getByTestId("tilt3d");
    expect(ref.current).toBe(root);
    expect(root).toHaveClass("relative", "touch-pan-y", "custom-root");
    expect(root.style.perspective).toBe("1400px");

    const surface = root.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-surface']"
    )!;
    expect(surface).toHaveClass(
      "preserve-3d",
      "rounded-[var(--radius-xl)]",
      "border-line",
      "bg-surface",
      "custom-surface"
    );
    expect(surface.style.transformStyle).toBe("preserve-3d");
    expect(surface.style.transform).toBe(
      "rotateX(0deg) rotateY(0deg) scale(1)"
    );

    const layer = screen.getByTestId("layer");
    expect(layerRef.current).toBe(layer);
    expect(layer).toHaveClass("preserve-3d", "relative");
    expect(layer.style.transform).toBe("translateZ(36px)");
    expect(layer).toHaveAttribute("data-depth", "36");

    const glare = root.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-glare']"
    )!;
    expect(glare).toHaveAttribute("aria-hidden", "true");
    expect(glare.style.opacity).toBe("0");
    expect(glare.style.background).toContain("var(--globe-atmosphere)");

    rerender(
      <TiltCard3D data-testid="tilt3d" glare={false}>
        <TiltCard3DLayer depth={-10} data-testid="flat-layer" />
      </TiltCard3D>
    );

    expect(screen.queryByTestId("tilt3d")?.querySelector("[data-slot='tilt-card-3d-glare']")).toBeNull();
    expect(screen.getByTestId("flat-layer").style.transform).toBe("translateZ(0px)");
  });

  it("tilts toward the pointer, follows glare and settles with spring inertia", () => {
    const frames = mockFrames();
    const onPointerMove = vi.fn();

    const { container } = render(
      <TiltCard3D data-testid="tilt" onPointerMove={onPointerMove}>
        Surface
      </TiltCard3D>
    );

    const root = screen.getByTestId("tilt");
    stubRect(root);
    const surface = container.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-surface']"
    )!;
    const glare = container.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-glare']"
    )!;

    firePointer(root, "pointermove", {
      pointerType: "mouse",
      clientX: 150,
      clientY: 25,
    });

    expect(onPointerMove).toHaveBeenCalledTimes(1);
    expect(frames.queue.length).toBe(1);
    expect(surface.style.willChange).toBe("transform");

    // First frame moves a fraction of the way toward the target.
    frames.flush(1);
    const first = transformValues(surface);
    expect(first.rotateX).toBeGreaterThan(0);
    expect(first.rotateX).toBeLessThan(5);
    expect(first.rotateY).toBeGreaterThan(0);
    expect(first.rotateY).toBeLessThan(5);
    expect(glare.style.opacity).not.toBe("0");

    // Let the critically damped spring settle without overshoot.
    frames.flush();
    const settled = transformValues(surface);
    expect(settled.rotateX).toBeCloseTo(5, 2);
    expect(settled.rotateY).toBeCloseTo(5, 2);
    expect(settled.scale).toBeCloseTo(1.015, 3);
    expect(Number(glare.style.opacity)).toBeCloseTo(0.12, 3);
    expect(glare.style.getPropertyValue("--tilt-glare-x")).toBe("75%");
    expect(glare.style.getPropertyValue("--tilt-glare-y")).toBe("25%");
    expect(surface.style.willChange).toBe("");

    // Leave the card: the spring returns to rest.
    fireEvent.pointerLeave(root, { pointerType: "mouse" });
    expect(frames.queue.length).toBe(1);
    frames.flush();
    const rested = transformValues(surface);
    expect(rested.rotateX).toBe(0);
    expect(rested.rotateY).toBe(0);
    expect(rested.scale).toBe(1);
    expect(glare.style.opacity).toBe("0");
    expect(glare.style.getPropertyValue("--tilt-glare-x")).toBe("50%");
  });

  it("supports touch drags without cancelling the gesture", () => {
    const frames = mockFrames();
    const { container } = render(<TiltCard3D data-testid="tilt-touch">Surface</TiltCard3D>);
    const root = screen.getByTestId("tilt-touch");
    stubRect(root);
    const surface = container.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-surface']"
    )!;

    // A hover-like touch move without a pointerdown does not engage the card.
    firePointer(root, "pointermove", {
      pointerType: "touch",
      pointerId: 4,
      clientX: 180,
      clientY: 10,
    });
    expect(frames.queue.length).toBe(0);

    const down = firePointer(root, "pointerdown", {
      pointerType: "touch",
      pointerId: 4,
      isPrimary: true,
      clientX: 20,
      clientY: 80,
    });
    expect(down.defaultPrevented).toBe(false);
    expect(frames.queue.length).toBe(1);

    firePointer(root, "pointermove", {
      pointerType: "touch",
      pointerId: 4,
      clientX: 160,
      clientY: 20,
    });
    frames.flush();
    expect(transformValues(surface).rotateY).toBeGreaterThan(0);
    expect(transformValues(surface).rotateY).toBeLessThan(10);
    expect(root).toHaveClass("touch-pan-y");

    firePointer(root, "pointerup", { pointerType: "touch", pointerId: 4 });
    expect(frames.queue.length).toBe(1);
    frames.flush();
    expect(transformValues(surface)).toEqual({
      rotateX: 0,
      rotateY: 0,
      scale: 1,
    });
  });

  it("stays static when disabled or when reduced motion is preferred", () => {
    const frames = mockFrames();
    const { container, unmount } = render(
      <TiltCard3D data-testid="disabled-tilt" disabled>
        Surface
      </TiltCard3D>
    );
    const root = screen.getByTestId("disabled-tilt");
    stubRect(root);
    firePointer(root, "pointermove", {
      pointerType: "mouse",
      clientX: 190,
      clientY: 10,
    });
    firePointer(root, "pointerdown", {
      pointerType: "touch",
      pointerId: 1,
      isPrimary: true,
      clientX: 190,
      clientY: 10,
    });
    expect(frames.queue.length).toBe(0);

    const surface = container.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-surface']"
    )!;
    expect(surface.style.transform).toBe(
      "rotateX(0deg) rotateY(0deg) scale(1)"
    );
    expect(surface.style.willChange).toBe("");
    unmount();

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

    const reduced = render(
      <TiltCard3D data-testid="reduced-tilt">Surface</TiltCard3D>
    );
    const reducedRoot = screen.getByTestId("reduced-tilt");
    stubRect(reducedRoot);
    firePointer(reducedRoot, "pointermove", {
      pointerType: "mouse",
      clientX: 190,
      clientY: 10,
    });
    expect(frames.queue.length).toBe(0);
    const reducedSurface = reduced.container.querySelector<HTMLElement>(
      "[data-slot='tilt-card-3d-surface']"
    )!;
    expect(reducedSurface.style.transform).toBe(
      "rotateX(0deg) rotateY(0deg) scale(1)"
    );
  });
});
