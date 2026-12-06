import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "../src/components/button";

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
});
