import { act, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  MorphingPanel,
  type MorphingPanelView,
} from "../src/components/morphing-panel";
import { resolvePanelDirection } from "../src/lib/morphing-panel";

const views: MorphingPanelView[] = [
  { id: "domain", title: "Enter a domain", content: <p>Domain step</p> },
  { id: "dns", title: "Add DNS records", content: <p>DNS step</p> },
  { id: "done", title: "Domain connected", content: <p>Done step</p> },
];

describe("resolvePanelDirection", () => {
  it("infers direction from view order and honours explicit overrides", () => {
    expect(resolvePanelDirection(views, "domain", "dns")).toBe("forward");
    expect(resolvePanelDirection(views, "dns", "domain")).toBe("backward");
    expect(resolvePanelDirection(views, "dns", "done", "backward")).toBe(
      "backward"
    );
    expect(resolvePanelDirection(views, null, "dns")).toBe("forward");
    expect(resolvePanelDirection(views, "unknown", "dns")).toBe("forward");
    expect(resolvePanelDirection(views, "dns", "dns")).toBe("forward");
  });
});

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];
  callback: ResizeObserverCallback;
  disconnected = false;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.push(target);
  }

  unobserve(target: Element) {
    this.observed = this.observed.filter((node) => node !== target);
  }

  disconnect() {
    this.disconnected = true;
    this.observed = [];
  }
}

describe("MorphingPanel", () => {
  const originalResizeObserver = globalThis.ResizeObserver;

  afterEach(() => {
    globalThis.ResizeObserver = originalResizeObserver;
    FakeResizeObserver.instances = [];
  });

  it("renders the active view, moves focus to the incoming heading and announces it", async () => {
    const onViewChange = vi.fn();
    const { rerender } = render(
      <MorphingPanel view="domain" views={views} onViewChange={onViewChange} />
    );

    expect(
      screen.getByRole("heading", { name: "Enter a domain" })
    ).toBeInTheDocument();
    expect(screen.getByText("Domain step")).toBeInTheDocument();
    expect(onViewChange).not.toHaveBeenCalled();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");

    rerender(
      <MorphingPanel view="dns" views={views} onViewChange={onViewChange} />
    );

    const heading = screen.getByRole("heading", { name: "Add DNS records" });
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(screen.getByText("DNS step")).toBeInTheDocument();
    await waitFor(() => expect(heading).toHaveFocus());
    expect(onViewChange).toHaveBeenCalledWith("dns", {
      previousView: "domain",
      direction: "forward",
    });
    expect(status).toHaveTextContent("Add DNS records");

    rerender(
      <MorphingPanel view="domain" views={views} onViewChange={onViewChange} />
    );

    await waitFor(() => {
      expect(onViewChange).toHaveBeenLastCalledWith("domain", {
        previousView: "dns",
        direction: "backward",
      });
    });
  });

  it("honours an explicit direction override and heading level", async () => {
    const onViewChange = vi.fn();
    const { rerender } = render(
      <MorphingPanel
        view="domain"
        views={views}
        direction="backward"
        headingLevel={2}
        onViewChange={onViewChange}
      />
    );
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();

    rerender(
      <MorphingPanel
        view="done"
        views={views}
        direction="backward"
        headingLevel={2}
        onViewChange={onViewChange}
      />
    );
    await waitFor(() => {
      expect(onViewChange).toHaveBeenCalledWith("done", {
        previousView: "domain",
        direction: "backward",
      });
    });
  });

  it("measures views with ResizeObserver and cleans up on unmount", () => {
    globalThis.ResizeObserver =
      FakeResizeObserver as unknown as typeof ResizeObserver;
    const { unmount, container } = render(
      <MorphingPanel view="domain" views={views} />
    );

    const observer = FakeResizeObserver.instances[0];
    expect(observer).toBeDefined();
    expect(observer.observed.length).toBeGreaterThanOrEqual(2);
    expect(
      container.querySelector('[data-slot="morphing-panel-container"]')
    ).not.toBeNull();

    act(() => {
      observer.callback([], observer as unknown as ResizeObserver);
    });

    unmount();
    expect(observer.disconnected).toBe(true);
  });

  it("falls back to the first view and renders nothing for an empty list", () => {
    const { container, rerender } = render(
      <MorphingPanel view="missing" views={views} />
    );
    expect(
      screen.getByRole("heading", { name: "Enter a domain" })
    ).toBeInTheDocument();

    rerender(<MorphingPanel view="missing" views={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("forwards refs and extra props to the root element", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <MorphingPanel
        ref={ref}
        view="domain"
        views={views}
        data-testid="panel"
        aria-label="Setup"
      />
    );
    expect(ref.current).toBe(screen.getByTestId("panel"));
    expect(screen.getByTestId("panel")).toHaveAttribute("aria-label", "Setup");
  });
});
