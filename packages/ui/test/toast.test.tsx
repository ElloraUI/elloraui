import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Toast, ToastViewport } from "../src/components/toast";

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders nothing while closed", () => {
    render(<Toast title="Saved" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders a status message when open", () => {
    render(
      <Toast
        defaultOpen
        title="Settings saved"
        description="Your changes are live."
      />
    );

    const toast = screen.getByRole("status");
    expect(toast).toHaveTextContent("Settings saved");
    expect(toast).toHaveTextContent("Your changes are live.");
  });

  it("uses an assertive alert for errors", () => {
    render(<Toast defaultOpen variant="error" title="Deploy failed" />);

    expect(screen.getByRole("alert")).toHaveAttribute("aria-live", "assertive");
  });

  it("dismisses an uncontrolled toast", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Toast
        defaultOpen
        onOpenChange={onOpenChange}
        title="Settings saved"
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" })
    );

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("auto-dismisses after the requested duration", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();

    render(
      <Toast
        defaultOpen
        duration={1000}
        onOpenChange={onOpenChange}
        title="Copied"
      />
    );

    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders an action slot", () => {
    render(
      <Toast
        defaultOpen
        title="Invite sent"
        action={<button type="button">Undo</button>}
      />
    );

    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("provides a labelled viewport region", () => {
    render(
      <ToastViewport label="Notifications">
        <Toast defaultOpen title="Saved" />
      </ToastViewport>
    );

    expect(
      screen.getByRole("region", { name: "Notifications" })
    ).toBeInTheDocument();
  });
});
