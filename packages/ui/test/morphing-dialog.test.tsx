import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  MorphingDialog,
  MorphingDialogDescription,
  MorphingDialogHero,
  MorphingDialogMeta,
  MorphingDialogTitle,
} from "../src/components/morphing-dialog";
import { shouldDismissSheetDrag } from "../src/lib/morphing-dialog";

function DialogFixture({
  onOpenChange,
  closeOnScrimClick,
  open,
}: {
  onOpenChange?: (open: boolean) => void;
  closeOnScrimClick?: boolean;
  open?: boolean;
}) {
  return (
    <MorphingDialog
      trigger={
        <div>
          <MorphingDialogTitle>Release 2.4</MorphingDialogTitle>
          <MorphingDialogDescription>Shipped to production</MorphingDialogDescription>
        </div>
      }
      open={open}
      onOpenChange={onOpenChange}
      closeOnScrimClick={closeOnScrimClick}
    >
      <MorphingDialogTitle>Release 2.4</MorphingDialogTitle>
      <MorphingDialogMeta>v2.4.0 · 12 commits</MorphingDialogMeta>
      <MorphingDialogDescription>
        Rollout completed in 4m 12s.
      </MorphingDialogDescription>
      <MorphingDialogHero>Hero</MorphingDialogHero>
      <button type="button">Inspect logs</button>
    </MorphingDialog>
  );
}

describe("shouldDismissSheetDrag", () => {
  it("dismisses on distance or downward velocity above threshold", () => {
    expect(
      shouldDismissSheetDrag({ offsetY: 96, velocityY: 0, distance: 96, velocity: 520 })
    ).toBe(true);
    expect(
      shouldDismissSheetDrag({ offsetY: 20, velocityY: 520, distance: 96, velocity: 520 })
    ).toBe(true);
  });

  it("keeps the sheet for short slow drags and upward flicks", () => {
    expect(
      shouldDismissSheetDrag({ offsetY: 40, velocityY: 100, distance: 96, velocity: 520 })
    ).toBe(false);
    expect(
      shouldDismissSheetDrag({ offsetY: 40, velocityY: -900, distance: 96, velocity: 520 })
    ).toBe(false);
    expect(
      shouldDismissSheetDrag({ offsetY: 0, velocityY: 0, distance: 96, velocity: 520 })
    ).toBe(false);
  });
});

const originalMatchMedia = window.matchMedia;

describe("MorphingDialog", () => {
  beforeEach(() => {
    // Keep AnimatePresence exits synchronous in jsdom, which has no layout or
    // WAAPI engine. Normal-motion behaviour is verified in the browser.
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  });

  it("opens from the trigger, labels the dialog and closes with Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<DialogFixture onOpenChange={onOpenChange} />);

    const trigger = screen.getByRole("button", { name: /Release 2.4/i });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);

    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    await waitFor(() => {
      expect(dialog).toHaveAttribute(
        "aria-labelledby",
        screen.getByRole("heading", { name: "Release 2.4" }).id
      );
    });
    expect(dialog).toHaveAttribute("aria-describedby");
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe("");
  });

  it("supports keyboard activation on the trigger", async () => {
    const user = userEvent.setup();
    render(<DialogFixture />);

    const trigger = screen.getByRole("button", { name: /Release 2.4/i });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("closes on scrim click and respects closeOnScrimClick=false", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<DialogFixture />);
    await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();

    await waitFor(() => {
      expect(document.querySelector('[data-slot="morphing-dialog-scrim"]')).not.toBeNull();
    });
    const scrim = document.querySelector('[data-slot="morphing-dialog-scrim"]');
    expect(scrim).not.toBeNull();
    await user.click(scrim as Element);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    unmount();

    render(<DialogFixture closeOnScrimClick={false} />);
    await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
    await screen.findByRole("dialog");
    const scrim2 = document.querySelector('[data-slot="morphing-dialog-scrim"]');
    await user.click(scrim2 as Element);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("traps focus, closes from the close button and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DialogFixture />);

    const trigger = screen.getByRole("button", { name: /Release 2.4/i });
    trigger.focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("dialog");
    const close = screen.getByRole("button", { name: "Close dialog" });
    const inspect = screen.getByRole("button", { name: "Inspect logs" });

    await waitFor(() => expect(close).toHaveFocus());

    await user.tab();
    expect(inspect).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(inspect).toHaveFocus();

    await user.click(close);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("is controlled when open is supplied", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <DialogFixture open={false} onOpenChange={onOpenChange} />
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<DialogFixture open onOpenChange={onOpenChange} />);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    rerender(<DialogFixture open={false} onOpenChange={onOpenChange} />);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("compensates for scrollbar width when locking body scroll", async () => {
    const user = userEvent.setup();
    const originalInnerWidth = window.innerWidth;
    const originalClientWidth = document.documentElement.clientWidth;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1024,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 1009,
    });
    document.body.style.paddingRight = "4px";

    try {
      render(<DialogFixture />);
      await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
      await screen.findByRole("dialog");
      expect(document.body.style.overflow).toBe("hidden");
      expect(document.body.style.paddingRight).toBe("19px");

      await user.keyboard("{Escape}");
      await waitFor(() => {
        expect(document.body.style.overflow).toBe("");
      });
      expect(document.body.style.paddingRight).toBe("4px");
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: originalInnerWidth,
      });
      Object.defineProperty(document.documentElement, "clientWidth", {
        configurable: true,
        value: originalClientWidth,
      });
      document.body.style.paddingRight = "";
    }
  });

  it("exposes internal scroll and drag handle slots", async () => {
    const user = userEvent.setup();
    render(<DialogFixture />);
    await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.querySelector('[data-slot="morphing-dialog-handle"]')).not.toBeNull();
    expect(dialog.querySelector(".overflow-y-auto")).not.toBeNull();
  });

  it("notifies open state changes from the close button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<DialogFixture onOpenChange={onOpenChange} />);
    await act(async () => {
      await user.click(screen.getByRole("button", { name: /Release 2.4/i }));
    });
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
