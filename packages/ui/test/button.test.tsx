import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button, type ButtonEffect } from "../src/components/button";

const effects: ButtonEffect[] = [
  "liquid",
  "ripple",
  "shine",
  "spotlight",
  "magnetic",
  "glass",
  "lift",
  "pulse",
  "orbit",
  "fill",
];

function mockRect(element: HTMLElement, rect: Partial<DOMRect> = {}) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 100,
    bottom: 40,
    width: 100,
    height: 40,
    toJSON: () => ({}),
    ...rect,
  });
}

// jsdom does not implement PointerEvent, so testing-library falls back to a
// plain Event and drops clientX/clientY/pointerType. Dispatch a MouseEvent
// with the pointer event name instead.
function firePointer(
  element: HTMLElement,
  type: "pointerdown" | "pointermove",
  init: MouseEventInit & { pointerType?: string } = {}
) {
  const { pointerType = "mouse", ...eventInit } = init;
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    ...eventInit,
  });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(element, event);
}

describe("Button", () => {
  it("renders a native button with type=button by default", () => {
    render(<Button>Deploy</Button>);

    const button = screen.getByRole("button", { name: "Deploy" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onClick and can be focused", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    await user.tab();
    expect(button).toHaveFocus();

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>
    );

    await user.click(screen.getByRole("button", { name: "Disabled" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("exposes a busy state and loading label", () => {
    render(
      <Button loading loadingLabel="Saving changes">
        Save
      </Button>
    );

    const button = screen.getByRole("button", { name: "Saving changes" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("merges classes onto a child with asChild", () => {
    render(
      <Button asChild variant="outline">
        <a href="/docs">Read docs</a>
      </Button>
    );

    const link = screen.getByRole("link", { name: "Read docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link.className).toContain("border-line");
  });

  it("forwards its ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Focus target</Button>);

    expect(ref.current).toBe(screen.getByRole("button"));
  });

  it("renders every effect with its layered class", () => {
    for (const effect of effects) {
      const { unmount } = render(<Button effect={effect}>Action</Button>);
      const button = screen.getByRole("button", { name: "Action" });

      expect(button).toHaveClass("button-effect", `button-effect--${effect}`);
      expect(button).not.toHaveClass("hover:opacity-100");
      unmount();
    }
  });

  it("keeps variant styling alongside an effect", () => {
    render(
      <Button variant="secondary" effect="shine">
        Save
      </Button>
    );

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("border-line-strong", "button-effect--shine");
  });

  it("merges props, events, ref and effects onto an asChild element", () => {
    const ref = createRef<HTMLButtonElement>();
    const buttonClick = vi.fn();
    const linkClick = vi.fn();

    render(
      <Button
        asChild
        effect="shine"
        ref={ref}
        onClick={buttonClick}
        data-testid="link-button"
      >
        <a
          href="/docs"
          className="underline"
          onClick={(event) => {
            linkClick();
            event.preventDefault();
          }}
        >
          Read docs
        </a>
      </Button>
    );

    const link = screen.getByRole("link", { name: "Read docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveAttribute("data-testid", "link-button");
    expect(link).toHaveClass("button-effect--shine", "underline");
    expect(ref.current).toBe(link);

    fireEvent.click(link);
    expect(linkClick).toHaveBeenCalledTimes(1);
    expect(buttonClick).toHaveBeenCalledTimes(1);
  });

  it("tracks the pointer for spotlight", () => {
    render(<Button effect="spotlight">Spotlight</Button>);
    const button = screen.getByRole("button", { name: "Spotlight" });
    mockRect(button, { left: 10, top: 20 });

    firePointer(button, "pointermove", {
      pointerType: "mouse",
      clientX: 35,
      clientY: 45,
    });

    expect(button.style.getPropertyValue("--button-spot-x")).toBe("25px");
    expect(button.style.getPropertyValue("--button-spot-y")).toBe("25px");

    fireEvent.pointerOut(button);
    expect(button.style.getPropertyValue("--button-spot-x")).toBe("");
    expect(button.style.getPropertyValue("--button-spot-y")).toBe("");
  });

  it("pulls toward the pointer and springs back on leave for magnetic", () => {
    render(<Button effect="magnetic">Magnetic</Button>);
    const button = screen.getByRole("button", { name: "Magnetic" });
    mockRect(button);

    firePointer(button, "pointermove", {
      pointerType: "mouse",
      clientX: 100,
      clientY: 20,
    });

    expect(button).toHaveAttribute("data-magnetized", "true");
    expect(button.style.getPropertyValue("--button-magnet-x")).toBe("6.00px");
    expect(button.style.getPropertyValue("--button-magnet-y")).toBe("0.00px");

    fireEvent.pointerOut(button);
    expect(button).not.toHaveAttribute("data-magnetized");
    expect(button.style.getPropertyValue("--button-magnet-x")).toBe("");
    expect(button.style.getPropertyValue("--button-magnet-y")).toBe("");
  });

  it("ignores touch and right-click pointer interactions", () => {
    render(
      <>
        <Button effect="ripple">Ripple</Button>
        <Button effect="magnetic">Magnetic</Button>
      </>
    );
    const ripple = screen.getByRole("button", { name: "Ripple" });
    const magnetic = screen.getByRole("button", { name: "Magnetic" });
    mockRect(ripple);
    mockRect(magnetic);

    firePointer(ripple, "pointerdown", {
      pointerType: "mouse",
      button: 2,
      clientX: 20,
      clientY: 10,
    });
    expect(ripple.querySelector(".button-ripple")).not.toBeInTheDocument();

    firePointer(magnetic, "pointermove", {
      pointerType: "touch",
      clientX: 100,
      clientY: 20,
    });
    expect(magnetic).not.toHaveAttribute("data-magnetized");
  });

  it("spawns a ripple on press and removes it when the animation ends", () => {
    render(<Button effect="ripple">Ripple</Button>);
    const button = screen.getByRole("button", { name: "Ripple" });
    mockRect(button);

    firePointer(button, "pointerdown", {
      pointerType: "mouse",
      button: 0,
      clientX: 20,
      clientY: 10,
    });

    const ripple = button.querySelector(".button-ripple");
    expect(ripple).toBeInTheDocument();
    expect(ripple).toHaveStyle({
      left: "20px",
      top: "10px",
      width: "220px",
      height: "220px",
    });

    fireEvent.animationEnd(ripple as Element);
    expect(button.querySelector(".button-ripple")).not.toBeInTheDocument();
  });

  it("spawns a centered ripple from the keyboard", () => {
    render(<Button effect="ripple">Ripple</Button>);
    const button = screen.getByRole("button", { name: "Ripple" });
    mockRect(button);

    fireEvent.keyDown(button, { key: "Enter" });
    expect(button.querySelector(".button-ripple")).toBeInTheDocument();

    fireEvent.keyDown(button, { key: "Enter", repeat: true });
    expect(button.querySelectorAll(".button-ripple")).toHaveLength(1);
  });

  it("keeps pointer effects still when reduced motion is preferred", () => {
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

    render(
      <>
        <Button effect="magnetic">Still</Button>
        <Button effect="spotlight">Light</Button>
        <Button effect="ripple">Ripple</Button>
      </>
    );
    const magnetic = screen.getByRole("button", { name: "Still" });
    const spotlight = screen.getByRole("button", { name: "Light" });
    const ripple = screen.getByRole("button", { name: "Ripple" });
    mockRect(magnetic);
    mockRect(spotlight);
    mockRect(ripple);

    firePointer(magnetic, "pointermove", {
      pointerType: "mouse",
      clientX: 100,
      clientY: 20,
    });
    firePointer(spotlight, "pointermove", {
      pointerType: "mouse",
      clientX: 20,
      clientY: 10,
    });
    firePointer(ripple, "pointerdown", {
      pointerType: "mouse",
      button: 0,
      clientX: 20,
      clientY: 10,
    });

    expect(magnetic).not.toHaveAttribute("data-magnetized");
    expect(magnetic.style.getPropertyValue("--button-magnet-x")).toBe("");
    expect(spotlight.style.getPropertyValue("--button-spot-x")).toBe("");
    expect(ripple.querySelector(".button-ripple")).not.toBeInTheDocument();
  });
});
