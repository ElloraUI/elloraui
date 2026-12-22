import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Link2 } from "lucide-react";

import {
  ButtonToProgress,
  HoldToConfirmButton,
  LiquidHeart,
  MagneticButton,
  OriginAwareMenu,
  SearchExpand,
  SkeletonHandoff,
  SlidingTabs,
  Switch,
  VelocityTilt,
} from "../src";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Switch (ToggleSquash)", () => {
  it("toggles with Enter and keeps aria-checked in sync", async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="Weekly digest" />);
    const toggle = screen.getByRole("switch", { name: "Weekly digest" });
    toggle.focus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAttribute("data-state", "checked");
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });
});

describe("MagneticButton (upgraded)", () => {
  it("activates from the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<MagneticButton onClick={onClick}>Publish release</MagneticButton>);
    const button = screen.getByRole("button", { name: "Publish release" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("HoldToConfirmButton (upgraded)", () => {
  it("exposes progressbar semantics and cancels with Escape", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();

    render(
      <HoldToConfirmButton
        duration={1200}
        label="Hold to delete project"
        onConfirm={onConfirm}
      />
    );

    const button = screen.getByRole("button", {
      name: /Hold to delete project/,
    });
    const meter = screen.getByRole("progressbar", {
      name: "Hold to confirm progress",
    });
    expect(meter).toHaveAttribute("aria-valuenow", "0");

    fireEvent.keyDown(button, { key: "Enter" });
    expect(button).toHaveAttribute("aria-busy", "true");

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(Number(meter.getAttribute("aria-valuenow"))).toBeGreaterThan(0);
    expect(Number(meter.getAttribute("aria-valuenow"))).toBeLessThan(100);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(button).not.toHaveAttribute("aria-busy");
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Confirmation cancelled");
  });
});

describe("SlidingTabs (TapPillGlide upgrade)", () => {
  it("supports Home/End, roving tabindex and decorative icons", async () => {
    const user = userEvent.setup();
    render(
      <SlidingTabs
        aria-label="Workspace sections"
        variant="pill"
        defaultValue="overview"
        items={[
          { value: "overview", label: "Overview" },
          {
            value: "links",
            label: "Links",
            icon: <Link2 data-testid="tab-icon" />,
          },
          { value: "usage", label: "Usage" },
        ]}
      />
    );

    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]).toHaveAttribute("tabindex", "0");
    expect(tabs[1]).toHaveAttribute("tabindex", "-1");
    expect(screen.getByTestId("tab-icon").closest("[aria-hidden='true']")).not.toBeNull();

    tabs[0].focus();
    await user.keyboard("{End}");
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(tabs[2]).toHaveAttribute("tabindex", "0");
    expect(tabs[2]).toHaveFocus();

    await user.keyboard("{Home}");
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowRight}");
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();
  });
});

describe("ButtonToProgress", () => {
  it("runs to completion and resets to idle", async () => {
    const onStart = vi.fn();
    const onComplete = vi.fn();
    render(
      <ButtonToProgress
        label="Export report"
        progressLabel="Exporting report"
        completeLabel="Report exported"
        duration={50}
        resetDelay={40}
        onStart={onStart}
        onComplete={onComplete}
      />
    );

    const button = screen.getByRole("button", { name: "Export report" });
    fireEvent.click(button);
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1), {
      timeout: 1500,
    });
    expect(button).toHaveAttribute("data-phase", "complete");
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100"
    );
    expect(screen.getByRole("status")).toHaveTextContent("Report exported");

    await waitFor(
      () => expect(button).toHaveAttribute("data-phase", "idle"),
      { timeout: 1500 }
    );
  });

  it("cancels a running job with Escape", () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();
    render(
      <ButtonToProgress
        label="Sync workspace"
        duration={5000}
        onComplete={onComplete}
        onCancel={onCancel}
      />
    );

    const button = screen.getByRole("button", { name: "Sync workspace" });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.keyDown(button, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onComplete).not.toHaveBeenCalled();
    expect(button).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("status")).toHaveTextContent("Cancelled");
  });
});

describe("OriginAwareMenu", () => {
  const items = [
    { id: "duplicate", label: "Duplicate project", shortcut: "D" },
    { id: "archive", label: "Archive project" },
    { id: "delete", label: "Delete project", danger: true, separatorBefore: true },
  ];

  it("opens from the keyboard, navigates items and selects with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <OriginAwareMenu
        trigger="Project actions"
        menuLabel="Project actions"
        items={items.map((item) => ({
          ...item,
          onSelect: item.id === "archive" ? onSelect : undefined,
        }))}
      />
    );

    const trigger = screen.getByRole("button", { name: "Project actions" });
    trigger.focus();
    await user.keyboard("{Enter}");

    const menu = await screen.findByRole("menu", { name: "Project actions" });
    expect(menu).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: /Duplicate project/ })).toHaveFocus()
    );

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: /Archive project/ })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("closes with Escape and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<OriginAwareMenu trigger="More actions" items={items} />);
    const trigger = screen.getByRole("button", { name: "More actions" });
    await user.click(trigger);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});

describe("SearchExpand", () => {
  it("expands on the hotkey, clears and collapses with Escape", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <SearchExpand
        hotkey="/"
        placeholder="Search components"
        searchLabel="Search components"
        onSubmit={onSubmit}
      />
    );

    const input = screen.getByRole("searchbox", { name: "Search components" });
    fireEvent.keyDown(window, { key: "/" });
    await waitFor(() => expect(input).toHaveFocus());
    expect(input.closest("[data-state]")).toHaveAttribute("data-state", "expanded");

    await user.type(input, "tokens");
    const clearButton = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearButton);
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();

    await user.type(input, "tokens{Enter}");
    expect(onSubmit).toHaveBeenLastCalledWith("tokens");

    await user.keyboard("{Escape}");
    expect(input.closest("[data-state]")).toHaveAttribute("data-state", "collapsed");
  });

  it("stays open on outside press while a query is present", async () => {
    const user = userEvent.setup();
    render(<SearchExpand searchLabel="Search releases" />);
    const input = screen.getByRole("searchbox", { name: "Search releases" });
    input.focus();
    await user.type(input, "changelog");
    fireEvent.pointerDown(document.body);
    expect(input.closest("[data-state]")).toHaveAttribute("data-state", "expanded");
  });
});

describe("LiquidHeart", () => {
  it("toggles with pointer and keyboard and announces the change", async () => {
    const user = userEvent.setup();
    const onLikedChange = vi.fn();
    render(<LiquidHeart count={128} onLikedChange={onLikedChange} />);

    const button = screen.getByRole("button", { name: "Like, 128 likes" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onLikedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("status")).toHaveTextContent("Liked");

    button.focus();
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(onLikedChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("status")).toHaveTextContent("Like removed");
  });
});

describe("SkeletonHandoff", () => {
  it("hides content while loading and hands off without remounting", async () => {
    const { rerender } = render(
      <SkeletonHandoff loading>
        <p>Release 0.4.0 is ready to review.</p>
      </SkeletonHandoff>
    );

    const hiddenText = screen.getByText("Release 0.4.0 is ready to review.");
    expect(hiddenText.closest("[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");

    rerender(
      <SkeletonHandoff loading={false}>
        <p>Release 0.4.0 is ready to review.</p>
      </SkeletonHandoff>
    );

    await waitFor(() =>
      expect(screen.getByText("Release 0.4.0 is ready to review.")).toBeInTheDocument()
    );
    expect(screen.getByRole("status")).toHaveTextContent("Content loaded");
    expect(
      screen.getByText("Release 0.4.0 is ready to review.").closest("[aria-hidden='true']")
    ).toBeNull();
  });

  it("announces loading when it enters the loading state", async () => {
    const { rerender } = render(
      <SkeletonHandoff loading={false}>
        <p>Usage summary</p>
      </SkeletonHandoff>
    );
    rerender(
      <SkeletonHandoff loading>
        <p>Usage summary</p>
      </SkeletonHandoff>
    );
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Loading content")
    );
  });
});

describe("VelocityTilt", () => {
  it("renders accessible content and stays upright on coarse pointers", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("coarse"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    try {
      render(
        <VelocityTilt>
          <h3>Release notes</h3>
          <p>Flick across the card to lean it.</p>
        </VelocityTilt>
      );
      const heading = screen.getByRole("heading", { name: "Release notes" });
      const card = heading.closest("div") as HTMLElement;
      fireEvent.pointerMove(card, {
        pointerType: "mouse",
        clientX: 10,
        clientY: 10,
      });
      fireEvent.pointerMove(card, {
        pointerType: "mouse",
        clientX: 80,
        clientY: 20,
      });
      expect(card.style.transform).toBe("");
      expect(screen.getByText("Flick across the card to lean it.")).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
