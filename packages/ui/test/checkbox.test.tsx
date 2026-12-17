import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Checkbox } from "../src/components/checkbox";

describe("Checkbox", () => {
  it("toggles when its label is clicked", async () => {
    const user = userEvent.setup();

    render(<Checkbox>Enable two-factor authentication</Checkbox>);

    const checkbox = screen.getByRole("checkbox", {
      name: "Enable two-factor authentication",
    });

    expect(checkbox).not.toBeChecked();
    await user.click(screen.getByText("Enable two-factor authentication"));
    expect(checkbox).toBeChecked();
  });

  it("supports the indeterminate state", () => {
    const { container } = render(
      <Checkbox indeterminate aria-label="Select all rows" />
    );

    const checkbox = screen.getByRole("checkbox", { name: "Select all rows" });
    expect((checkbox as HTMLInputElement).indeterminate).toBe(true);
    expect(container.querySelector("[data-state]")).toHaveAttribute(
      "data-state",
      "indeterminate"
    );
  });

  it("starts checked when uncontrolled with defaultChecked", () => {
    render(<Checkbox defaultChecked>Remember this device</Checkbox>);

    expect(
      screen.getByRole("checkbox", { name: "Remember this device" }),
    ).toBeChecked();
  });

  it("supports controlled state", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <Checkbox checked={false} onChange={onChange} aria-label="Subscribe" />
    );

    const checkbox = screen.getByRole("checkbox", { name: "Subscribe" });
    await user.click(checkbox);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(checkbox).not.toBeChecked();

    rerender(
      <Checkbox checked onChange={onChange} aria-label="Subscribe" />
    );
    expect(checkbox).toBeChecked();
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();

    render(<Checkbox disabled>Disabled option</Checkbox>);

    const checkbox = screen.getByRole("checkbox", { name: "Disabled option" });
    await user.click(screen.getByText("Disabled option"));
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toBeDisabled();
  });
});
