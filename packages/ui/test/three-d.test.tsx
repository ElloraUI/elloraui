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
import { RingCarousel } from "../src/components/ring-carousel";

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
  vi.useRealTimers();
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


const ringItems = [
  <div key="one">Slide one</div>,
  <div key="two">Slide two</div>,
  <div key="three">Slide three</div>,
  <div key="four">Slide four</div>,
];

function ringSlides(root: HTMLElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>('[data-slot="ring-carousel-slide"]')
  );
}

function ringDots(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLButtonElement>("[data-ring-dot='true']"));
}

describe("RingCarousel", () => {
  it("renders accessible slides, controls, labels and forwards root props", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <RingCarousel
        ref={ref}
        data-testid="ring"
        className="custom-ring"
        ariaLabel="Release highlights"
        labels={["Overview", "Metrics", "Rollout", "Feedback"]}
        defaultIndex={1}
        items={ringItems}
      />
    );

    const root = screen.getByTestId("ring");
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("role", "region");
    expect(root).toHaveAttribute("aria-roledescription", "carousel");
    expect(root).toHaveAttribute("aria-label", "Release highlights");
    expect(root).toHaveClass("relative", "select-none", "touch-pan-y", "custom-ring");

    const slides = ringSlides(root);
    expect(slides).toHaveLength(4);
    expect(slides[0]).toHaveAttribute("role", "group");
    expect(slides[0]).toHaveAttribute("aria-roledescription", "slide");
    expect(slides[0]).toHaveAttribute("aria-label", "Overview (1 of 4)");
    expect(slides[0]).toHaveAttribute("aria-hidden", "true");
    expect(slides[0]).toHaveAttribute("inert");
    expect(slides[0]).toHaveAttribute("tabindex", "-1");
    expect(slides[0]).toHaveAttribute("data-active", "false");

    expect(slides[1]).toHaveAttribute("aria-label", "Metrics (2 of 4)");
    expect(slides[1]).not.toHaveAttribute("aria-hidden");
    expect(slides[1]).not.toHaveAttribute("inert");
    expect(slides[1]).toHaveAttribute("tabindex", "0");
    expect(slides[1]).toHaveAttribute("data-active", "true");
    expect(slides[1].style.transform).toContain("rotateY(0deg)");
    expect(slides[1].style.opacity).toBe("1");

    const prev = screen.getByRole("button", { name: "Previous slide" });
    const next = screen.getByRole("button", { name: "Next slide" });
    expect(prev).toHaveAttribute("aria-controls");
    expect(next).toHaveAttribute("aria-controls");

    const dots = ringDots(root);
    expect(dots).toHaveLength(4);
    expect(dots[0]).toHaveAttribute("aria-label", "Go to slide 1 of 4: Overview");
    expect(dots[0]).toHaveAttribute("tabindex", "-1");
    expect(dots[0]).not.toHaveAttribute("aria-current");
    expect(dots[1]).toHaveAttribute("aria-label", "Go to slide 2 of 4: Metrics");
    expect(dots[1]).toHaveAttribute("aria-current", "true");
    expect(dots[1]).toHaveAttribute("tabindex", "0");

    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "Slide 2 of 4: Metrics"
    );
  });

  it("handles controlled and uncontrolled navigation with spring frames", () => {
    const frames = mockFrames();
    const onIndexChange = vi.fn();

    const { rerender, unmount } = render(
      <RingCarousel
        data-testid="controlled-ring"
        items={ringItems}
        index={0}
        itemWidth={200}
        itemHeight={240}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("controlled-ring");
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    // Controlled: nothing moves until the parent passes the new index.
    expect(ringSlides(root)[0]).toHaveAttribute("data-active", "true");
    expect(ringSlides(root)[1]).toHaveAttribute("data-active", "false");

    rerender(
      <RingCarousel
        data-testid="controlled-ring"
        items={ringItems}
        index={1}
        itemWidth={200}
        itemHeight={240}
        onIndexChange={onIndexChange}
      />
    );

    const slides = ringSlides(root);
    expect(slides[1]).toHaveAttribute("data-active", "true");
    expect(slides[1]).not.toHaveAttribute("inert");
    expect(frames.queue.length).toBe(1);

    // Before frames run the visual position still matches the previous pose.
    expect(slides[0].style.transform).toContain("rotateY(0deg)");
    expect(frames.flush()).toBeGreaterThan(0);
    expect(slides[1].style.transform).toContain("rotateY(0deg)");
    expect(slides[0].style.transform).not.toContain("rotateY(0deg)");
    expect(Number(slides[0].style.opacity)).toBeLessThan(1);
    expect(slides[1].style.willChange).toBe("");

    unmount();

    const uncontrolledChange = vi.fn();
    const uncontrolled = render(
      <RingCarousel
        data-testid="uncontrolled-ring"
        items={ringItems}
        defaultIndex={3}
        itemWidth={200}
        itemHeight={240}
        onIndexChange={uncontrolledChange}
      />
    );
    const ring = screen.getByTestId("uncontrolled-ring");
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(uncontrolledChange).toHaveBeenLastCalledWith(0);
    expect(ringSlides(ring)[0]).toHaveAttribute("data-active", "true");

    fireEvent.click(
      screen.getByRole("button", { name: "Go to slide 3 of 4" })
    );
    expect(uncontrolledChange).toHaveBeenLastCalledWith(2);
    expect(ringSlides(ring)[2]).toHaveAttribute("data-active", "true");
    expect(uncontrolled.container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "Slide 3 of 4"
    );
  });

  it("supports arrow keys, Home/End, wrapping and roving focus", () => {
    const frames = mockFrames();
    const onIndexChange = vi.fn();
    const { container } = render(
      <RingCarousel
        data-testid="keyboard-ring"
        items={ringItems}
        labels={["Overview", "Metrics", "Rollout", "Feedback"]}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("keyboard-ring");
    const slides = ringSlides(root);
    slides[0].focus();

    fireEvent.keyDown(slides[0], { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(ringSlides(root)[1]).toHaveAttribute("data-active", "true");
    expect(document.activeElement).toBe(ringSlides(root)[1]);

    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(onIndexChange).toHaveBeenLastCalledWith(3);
    expect(document.activeElement).toBe(ringSlides(root)[3]);

    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(document.activeElement).toBe(ringSlides(root)[0]);

    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(3);
    expect(document.activeElement).toBe(ringSlides(root)[3]);

    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    const dots = ringDots(root);
    expect(document.activeElement).toBe(ringSlides(root)[0]);

    dots[0].focus();
    fireEvent.keyDown(dots[0], { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(document.activeElement).toBe(ringDots(root)[1]);
    expect(ringDots(root)[1]).toHaveAttribute("aria-current", "true");
    expect(ringDots(root)[0]).toHaveAttribute("tabindex", "-1");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "Slide 2 of 4: Metrics"
    );
    expect(frames.queue.length).toBeGreaterThan(0);
  });

  it("drags and swipes with inertia without cancelling pointer events", () => {
    const frames = mockFrames();
    const onIndexChange = vi.fn();
    const { container } = render(
      <RingCarousel
        data-testid="drag-ring"
        items={ringItems}
        itemWidth={200}
        itemHeight={240}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("drag-ring");
    const slides = ringSlides(root);

    const down = firePointer(root, "pointerdown", {
      pointerType: "mouse",
      pointerId: 7,
      clientX: 320,
      clientY: 120,
    });
    expect(down.defaultPrevented).toBe(false);
    expect(root).toHaveAttribute("data-dragging", "true");

    const move = firePointer(root, "pointermove", {
      pointerType: "mouse",
      pointerId: 7,
      clientX: 160,
      clientY: 122,
    });
    expect(move.defaultPrevented).toBe(false);
    expect(slides[0].style.transform).not.toContain("rotateY(0deg)");
    expect(Number(slides[0].style.opacity)).toBeLessThan(1);

    const up = firePointer(root, "pointerup", {
      pointerType: "mouse",
      pointerId: 7,
      clientX: 160,
      clientY: 122,
    });
    expect(up.defaultPrevented).toBe(false);
    expect(root).not.toHaveAttribute("data-dragging");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(slides[1]).toHaveAttribute("data-active", "true");

    frames.flush();
    expect(slides[1].style.transform).toContain("rotateY(0deg)");
    expect(slides[1].style.willChange).toBe("");

    // A short, slow drag snaps back to the current slide.
    firePointer(root, "pointerdown", {
      pointerType: "mouse",
      pointerId: 8,
      clientX: 200,
      clientY: 120,
    });
    firePointer(root, "pointermove", {
      pointerType: "mouse",
      pointerId: 8,
      clientX: 196,
      clientY: 120,
    });
    firePointer(root, "pointerup", {
      pointerType: "mouse",
      pointerId: 8,
      clientX: 196,
      clientY: 120,
    });
    frames.flush();
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(slides[1]).toHaveAttribute("data-active", "true");

    // Vertical touch intent aborts the drag without preventing scrolling.
    firePointer(root, "pointerdown", {
      pointerType: "touch",
      pointerId: 9,
      clientX: 200,
      clientY: 100,
    });
    const touchMove = firePointer(root, "pointermove", {
      pointerType: "touch",
      pointerId: 9,
      clientX: 203,
      clientY: 150,
    });
    expect(touchMove.defaultPrevented).toBe(false);
    expect(root).not.toHaveAttribute("data-dragging");
    expect(root).toHaveClass("touch-pan-y");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "Slide 2 of 4"
    );
  });

  it("supports horizontal wheel gestures and ignores vertical scrolling", () => {
    const frames = mockFrames();
    const onIndexChange = vi.fn();
    render(
      <RingCarousel
        data-testid="wheel-ring"
        items={ringItems}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("wheel-ring");
    const vertical = fireEvent.wheel(root, { deltaX: 0, deltaY: 80 });
    expect(vertical).toBe(true);
    expect(onIndexChange).not.toHaveBeenCalled();

    const horizontal = fireEvent.wheel(root, { deltaX: 64, deltaY: 2 });
    expect(horizontal).toBe(true);
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    const up = firePointer(root, "pointerup", {
      pointerType: "mouse",
      pointerId: 99,
    });
    expect(up.defaultPrevented).toBe(false);
    frames.flush();
  });

  it("autoplays while visible and pauses on hover, focus and when offscreen", () => {
    vi.useFakeTimers();
    const frames = mockFrames();
    const onIndexChange = vi.fn();
    let intersectionCallback:
      | ((entries: Array<{ isIntersecting: boolean }>) => void)
      | null = null;

    class MockIntersectionObserver {
      root = null;
      rootMargin = "";
      thresholds = [];
      constructor(
        callback: (entries: Array<{ isIntersecting: boolean }>) => void
      ) {
        intersectionCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

    const { container } = render(
      <RingCarousel
        data-testid="autoplay-ring"
        items={ringItems}
        autoPlay
        autoPlayInterval={5000}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("autoplay-ring");
    expect(intersectionCallback).not.toBeNull();

    act(() => {
      intersectionCallback!([{ isIntersecting: true }]);
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(ringSlides(root)[1]).toHaveAttribute("data-active", "true");

    fireEvent.pointerEnter(root);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(ringSlides(root)[1]).toHaveAttribute("data-active", "true");

    fireEvent.pointerLeave(root);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(ringSlides(root)[2]).toHaveAttribute("data-active", "true");

    const thirdSlide = ringSlides(root)[2];
    fireEvent.focus(thirdSlide);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(ringSlides(root)[2]).toHaveAttribute("data-active", "true");

    fireEvent.blur(thirdSlide, { relatedTarget: null });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(ringSlides(root)[3]).toHaveAttribute("data-active", "true");

    // Leaving the viewport pauses autoplay again.
    act(() => {
      intersectionCallback!([{ isIntersecting: false }]);
    });
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(ringSlides(root)[3]).toHaveAttribute("data-active", "true");

    // Hidden tab also pauses.
    act(() => {
      intersectionCallback!([{ isIntersecting: true }]);
    });
    const visibilitySpy = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(ringSlides(root)[3]).toHaveAttribute("data-active", "true");
    visibilitySpy.mockRestore();

    // Resuming visible tab continues from the current slide.
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(ringSlides(root)[0]).toHaveAttribute("data-active", "true");

    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent(
      "Slide 1 of 4"
    );
    frames.flush();
  });

  it("stays static and snaps instantly under reduced motion", () => {
    const reducedImplementation = (query: string) =>
      ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList;
    vi.spyOn(window, "matchMedia").mockImplementation(reducedImplementation);

    const frames = mockFrames();
    const onIndexChange = vi.fn();
    vi.useFakeTimers();

    const { rerender } = render(
      <RingCarousel
        data-testid="reduced-ring"
        items={ringItems}
        itemWidth={200}
        itemHeight={240}
        autoPlay
        autoPlayInterval={5000}
        onIndexChange={onIndexChange}
      />
    );

    const root = screen.getByTestId("reduced-ring");
    let slides = ringSlides(root);
    expect(slides[0].style.transform).toBe("none");
    expect(slides[0].style.visibility).toBe("visible");
    expect(slides[1].style.transform).toBe("none");
    expect(slides[1].style.visibility).toBe("hidden");
    expect(slides[1].style.opacity).toBe("0");
    expect(slides[1]).toHaveAttribute("inert");

    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(onIndexChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    slides = ringSlides(root);
    expect(slides[1]).toHaveAttribute("data-active", "true");
    expect(slides[1].style.transform).toBe("none");
    expect(slides[1].style.visibility).toBe("visible");
    expect(slides[0].style.visibility).toBe("hidden");
    expect(frames.queue.length).toBe(0);

    // Wheel navigation is disabled with reduced motion.
    fireEvent.wheel(root, { deltaX: 80, deltaY: 0 });
    expect(onIndexChange).toHaveBeenCalledTimes(1);

    // Touch drag still selects a slide, but snaps without any frames.
    firePointer(root, "pointerdown", {
      pointerType: "touch",
      pointerId: 3,
      clientX: 280,
      clientY: 120,
    });
    firePointer(root, "pointermove", {
      pointerType: "touch",
      pointerId: 3,
      clientX: 100,
      clientY: 120,
    });
    firePointer(root, "pointerup", {
      pointerType: "touch",
      pointerId: 3,
      clientX: 100,
      clientY: 120,
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(ringSlides(root)[2]).toHaveAttribute("data-active", "true");
    expect(ringSlides(root)[2].style.transform).toBe("none");
    expect(frames.queue.length).toBe(0);

    rerender(
      <RingCarousel
        data-testid="reduced-ring"
        items={ringItems}
        itemWidth={200}
        itemHeight={240}
        showControls={false}
      />
    );
    expect(
      screen.queryByRole("button", { name: "Next slide" })
    ).not.toBeInTheDocument();
  });

  it("renders an empty region without controls when there are no items", () => {
    render(
      <RingCarousel
        data-testid="empty-ring"
        items={[]}
        ariaLabel="Empty carousel"
      />
    );
    const root = screen.getByTestId("empty-ring");
    expect(root).toHaveAttribute("aria-label", "Empty carousel");
    expect(ringSlides(root)).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Next slide" })).not.toBeInTheDocument();
    expect(root.querySelector("[aria-live='polite']")).toHaveTextContent("");
  });
});
