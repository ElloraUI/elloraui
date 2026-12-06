import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Switch } from "../src/components/switch";

describe("Switch", () => {
  it("renders as a switch with an unchecked state", () => {
    render(<Switch aria-label="Product updates" />);

    const toggle = screen.getByRole("switch", { name: "Product updates" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();

    render(<Switch aria-label="Product updates" />);
    const toggle = screen.getByRole("switch", { name: "Product updates" });

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("toggles with the space key", async () => {
    const user = userEvent.setup();

    render(<Switch aria-label="Product updates" />);
    const toggle = screen.getByRole("switch", { name: "Product updates" });

    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("supports controlled state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        aria-label="Controlled"
      />
    );

    const toggle = screen.getByRole("switch", { name: "Controlled" });
    await user.click(toggle);

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();

    render(<Switch disabled aria-label="Disabled switch" />);
    const toggle = screen.getByRole("switch", { name: "Disabled switch" });

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toBeDisabled();
  });
});
