import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  Toaster,
  ToastStack,
  toast,
} from "../src/components/toast-stack";
import {
  ToastStore,
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  partitionToastQueue,
  shouldDismissToastDrag,
  toastStore,
  visibleToastIds,
  type ToastItem,
} from "../src/lib/toast-store";

interface ManualClock {
  now: () => number;
  setTimeout: (cb: () => void, ms: number) => number;
  clearTimeout: (handle: number) => void;
  advance: (ms: number) => void;
  pending: () => number;
}

function createClock(): ManualClock {
  let time = 0;
  let nextHandle = 1;
  const timers = new Map<number, { at: number; cb: () => void }>();

  return {
    now: () => time,
    setTimeout: (cb, ms) => {
      const handle = nextHandle++;
      timers.set(handle, { at: time + ms, cb });
      return handle;
    },
    clearTimeout: (handle) => {
      timers.delete(handle);
    },
    advance: (ms) => {
      const target = time + ms;
      while (true) {
        let nextEntry: [number, { at: number; cb: () => void }] | null = null;
        for (const entry of timers) {
          if (entry[1].at <= target && (!nextEntry || entry[1].at < nextEntry[1].at)) {
            nextEntry = entry;
          }
        }
        if (!nextEntry) break;
        const [handle, entry] = nextEntry;
        timers.delete(handle);
        time = entry.at;
        entry.cb();
      }
      time = target;
    },
    pending: () => timers.size,
  };
}

function makeStore(clock: ManualClock, maxVisible = 3) {
  let id = 0;
  return new ToastStore({
    maxVisible,
    now: clock.now,
    setTimeout: clock.setTimeout as unknown as (
      cb: () => void,
      ms: number
    ) => ReturnType<typeof setTimeout>,
    clearTimeout: clock.clearTimeout as unknown as (
      handle: ReturnType<typeof setTimeout>
    ) => void,
    createId: () => `t-${++id}`,
  });
}

function makeItem(id: string): ToastItem {
  return {
    id,
    title: id,
    variant: "info",
    duration: 1000,
    dismissible: true,
    createdAt: 0,
    sequence: 0,
  };
}

describe("toast queue helpers", () => {
  it("partitions visible and queued toasts in FIFO order", () => {
    const items = ["a", "b", "c", "d", "e"].map(makeItem);
    expect(visibleToastIds(items, 2)).toEqual(["a", "b"]);
    expect(partitionToastQueue(items, 2)).toEqual({
      visible: items.slice(0, 2),
      queued: items.slice(2),
    });
    expect(partitionToastQueue(items, 0).visible).toHaveLength(1);
  });

  it("decides swipe dismissal from distance or velocity", () => {
    expect(shouldDismissToastDrag({ offsetX: 80, velocityX: 0 })).toBe(true);
    expect(shouldDismissToastDrag({ offsetX: -80, velocityX: 0 })).toBe(true);
    expect(shouldDismissToastDrag({ offsetX: 10, velocityX: 520 })).toBe(true);
    expect(shouldDismissToastDrag({ offsetX: 10, velocityX: -520 })).toBe(true);
    expect(shouldDismissToastDrag({ offsetX: 20, velocityX: 100 })).toBe(false);
  });

  it("parses and matches hotkeys including code fallbacks", () => {
    const spec = parseHotkey("Alt+T");
    expect(spec).toEqual({
      key: "t",
      alt: true,
      ctrl: false,
      meta: false,
      shift: false,
    });
    expect(parseHotkey("")).toBeNull();
    expect(parseHotkey("Alt+")).toBeNull();
    expect(parseHotkey("Alt+T+U")).toBeNull();
    expect(parseHotkey("Control+Shift+Space")).toEqual({
      key: " ",
      ctrl: true,
      shift: true,
      alt: false,
      meta: false,
    });

    expect(
      matchesHotkey(
        { key: "t", altKey: true, ctrlKey: false, metaKey: false, shiftKey: false },
        spec!
      )
    ).toBe(true);
    expect(
      matchesHotkey(
        {
          key: "†",
          code: "KeyT",
          altKey: true,
          ctrlKey: false,
          metaKey: false,
          shiftKey: false,
        },
        spec!
      )
    ).toBe(true);
    expect(
      matchesHotkey(
        { key: "t", altKey: false, ctrlKey: false, metaKey: false, shiftKey: false },
        spec!
      )
    ).toBe(false);
  });

  it("detects editable targets", () => {
    const input = document.createElement("input");
    const plain = document.createElement("div");
    const editable = document.createElement("div");
    const child = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    editable.appendChild(child);
    expect(isEditableTarget(input)).toBe(true);
    expect(isEditableTarget(plain)).toBe(false);
    expect(isEditableTarget(child)).toBe(true);
    expect(isEditableTarget(null)).toBe(false);
  });
});

describe("ToastStore", () => {
  it("queues extra toasts and promotes them when visible ones dismiss", () => {
    const clock = createClock();
    const store = makeStore(clock, 2);
    store.add({ title: "One" });
    store.add({ title: "Two" });
    store.add({ title: "Three" });
    store.add({ title: "Four" });

    let snapshot = store.getSnapshot();
    expect(snapshot.toasts.map((item) => item.title)).toEqual([
      "One",
      "Two",
      "Three",
      "Four",
    ]);
    expect(partitionToastQueue(snapshot.toasts, 2).visible.map((item) => item.title)).toEqual([
      "One",
      "Two",
    ]);
    expect(clock.pending()).toBe(2);

    store.dismiss("t-1");
    snapshot = store.getSnapshot();
    expect(snapshot.toasts.map((item) => item.id)).toEqual(["t-2", "t-3", "t-4"]);
    expect(clock.pending()).toBe(2);
    expect(partitionToastQueue(snapshot.toasts, 2).visible.map((item) => item.id)).toEqual([
      "t-2",
      "t-3",
    ]);
  });

  it("auto-dismisses after duration and stops timers for persistent toasts", () => {
    const clock = createClock();
    const store = makeStore(clock);
    const onDismiss = vi.fn();
    const onAutoClose = vi.fn();
    store.add({ title: "Timed", duration: 1000, onDismiss, onAutoClose });
    store.add({ title: "Sticky", duration: 0 });

    expect(clock.pending()).toBe(1);
    clock.advance(999);
    expect(store.getSnapshot().toasts).toHaveLength(2);
    clock.advance(1);
    expect(store.getSnapshot().toasts.map((item) => item.title)).toEqual(["Sticky"]);
    expect(onDismiss).toHaveBeenCalledWith("auto");
    expect(onAutoClose).toHaveBeenCalledTimes(1);

    clock.advance(10000);
    expect(store.getSnapshot().toasts.map((item) => item.title)).toEqual(["Sticky"]);
  });

  it("pauses on holds and resumes with the remaining duration", () => {
    const clock = createClock();
    const store = makeStore(clock);
    store.add({ title: "Paused", duration: 1000 });

    clock.advance(400);
    store.setHold("hover", true);
    expect(clock.pending()).toBe(0);
    clock.advance(5000);
    expect(store.getSnapshot().toasts).toHaveLength(1);
    expect(clock.pending()).toBe(0);

    store.setHold("hover", false);
    expect(clock.pending()).toBe(1);
    clock.advance(599);
    expect(store.getSnapshot().toasts).toHaveLength(1);
    clock.advance(1);
    expect(store.getSnapshot().toasts).toHaveLength(0);
  });

  it("dedupes and updates by id, resetting the timer and preserving order", () => {
    const clock = createClock();
    const store = makeStore(clock);
    store.add({ id: "sync", title: "Syncing", variant: "loading", duration: 0 });
    store.add({ id: "other", title: "Other", duration: 2000 });

    expect(clock.pending()).toBe(1);
    const updated = store.update("sync", {
      title: "Synced",
      variant: "success",
      duration: 800,
    });
    expect(updated?.title).toBe("Synced");
    expect(store.getSnapshot().toasts.map((item) => item.id)).toEqual([
      "sync",
      "other",
    ]);
    expect(clock.pending()).toBe(2);

    clock.advance(799);
    expect(store.getSnapshot().toasts.map((item) => item.id)).toEqual([
      "sync",
      "other",
    ]);
    clock.advance(1);
    expect(store.getSnapshot().toasts.map((item) => item.id)).toEqual(["other"]);
    expect(store.update("missing", { title: "Nope" })).toBeNull();
  });

  it("moves queued toasts into view when maxVisible changes", () => {
    const clock = createClock();
    const store = makeStore(clock, 1);
    store.add({ title: "One", duration: 1000 });
    store.add({ title: "Two", duration: 1000 });
    expect(clock.pending()).toBe(1);

    store.setMaxVisible(2);
    expect(clock.pending()).toBe(2);
    store.setMaxVisible(1);
    expect(clock.pending()).toBe(1);
  });

  it("notifies listeners, calls onDismiss reasons and resets cleanly", () => {
    const clock = createClock();
    const store = makeStore(clock);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const onDismiss = vi.fn();
    store.add({ id: "a", title: "A", onDismiss });
    store.add({ id: "b", title: "B" });
    expect(listener).toHaveBeenCalledTimes(2);

    store.dismiss("a", "action");
    expect(onDismiss).toHaveBeenCalledWith("action");
    store.dismiss();
    expect(store.getSnapshot().toasts).toHaveLength(0);
    unsubscribe();
    store.add({ title: "C" });
    expect(listener).toHaveBeenCalledTimes(4);

    store.reset();
    expect(store.getSnapshot().toasts).toHaveLength(0);
    expect(clock.pending()).toBe(0);
  });
});

function ToastHarness() {
  return (
    <>
      <ToastStack />
      <button type="button">Outside</button>
    </>
  );
}

const originalMatchMedia = window.matchMedia;

describe("ToastStack component", () => {
  beforeEach(() => {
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
    act(() => {
      toastStoreReset();
    });
    document.body.style.overflow = "";
  });

  it("renders imperative toasts with status/alert roles and positions", async () => {
    const user = userEvent.setup();
    render(<ToastHarness />);

    act(() => {
      toast.success("Deploy finished", { description: "Live on production" });
      toast.error("Build failed", { duration: 0 });
      toast.message("Heads up", {
        duration: 0,
        position: "top-left",
      });
    });

    await waitFor(() => {
      expect(screen.getAllByRole("status")).toHaveLength(2);
      expect(screen.getByRole("alert")).toHaveTextContent("Build failed");
    });
    expect(screen.getByText("Deploy finished")).toBeInTheDocument();
    expect(screen.getByText("Live on production")).toBeInTheDocument();
    const stack = document.querySelector('[data-slot="toast-stack"]');
    expect(stack).toHaveAttribute("role", "region");
    expect(stack).toHaveAttribute("aria-label", "Notifications");
    expect(stack).toHaveAttribute("aria-keyshortcuts", "Alt+T");
    expect(
      document.querySelector('[data-position="top-left"] [data-toast-id]')
    ).toHaveTextContent("Heads up");

    const deployCard = screen
      .getByText("Deploy finished")
      .closest("[data-toast-id]") as HTMLElement;
    await user.click(within(deployCard).getByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => {
      expect(screen.queryByText("Deploy finished")).not.toBeInTheDocument();
    });
  });

  it("runs action and cancel handlers and dismisses the toast", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ToastHarness />);

    act(() => {
      toast({
        title: "Delete project?",
        duration: 0,
        action: { label: "Delete", onClick },
        cancel: { label: "Keep" },
      });
    });

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText("Delete project?")).not.toBeInTheDocument();
    });

    act(() => {
      toast({
        id: "cancel-toast",
        title: "Discard draft?",
        duration: 0,
        cancel: { label: "Keep" },
      });
    });
    await user.click(screen.getByRole("button", { name: "Keep" }));
    await waitFor(() => {
      expect(screen.queryByText("Discard draft?")).not.toBeInTheDocument();
    });
  });

  it("morphs a toast through toast.promise loading → success and error", async () => {
    let resolve!: (value: string) => void;
    const pending = new Promise<string>((res) => {
      resolve = res;
    });
    render(<ToastHarness />);

    let promise!: Promise<string>;
    act(() => {
      promise = toast.promise(pending, {
        loading: { title: "Uploading", description: "Preparing files" },
        success: (value) => ({
          title: "Uploaded",
          description: value,
          duration: 0,
        }),
        error: (error) => ({
          title: "Upload failed",
          description: String(error),
          duration: 0,
        }),
      });
    });

    expect(screen.getByRole("status")).toHaveTextContent("Uploading");
    expect(screen.getByText("Preparing files")).toBeInTheDocument();

    await act(async () => {
      resolve("3 files");
      await promise;
    });
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Uploaded");
      expect(screen.getByText("3 files")).toBeInTheDocument();
    });
    expect(screen.queryByText("Preparing files")).not.toBeInTheDocument();

    const failing = Promise.reject(new Error("Network down"));
    failing.catch(() => {});
    act(() => {
      void toast
        .promise(failing, {
          loading: { title: "Retrying" },
          success: { title: "Never" },
          error: (error) => ({
            title: "Could not reach API",
            description: error instanceof Error ? error.message : "Unknown",
            duration: 0,
          }),
        })
        .catch(() => {});
    });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Could not reach API");
      expect(screen.getByText("Network down")).toBeInTheDocument();
    });
  });

  it("focuses the newest toast with the hotkey and dismisses it with Escape", async () => {
    const user = userEvent.setup();
    render(<ToastHarness />);

    act(() => {
      toast.message("First", { duration: 0 });
      toast.message("Second", { duration: 0 });
    });
    const second = await screen.findByText("Second");
    const secondCard = second.closest("[data-toast-id]") as HTMLElement;
    const firstCard = screen
      .getByText("First")
      .closest("[data-toast-id]") as HTMLElement;

    await user.keyboard("{Alt>}t{/Alt}");
    expect(secondCard).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("Second")).not.toBeInTheDocument();
    });
    await waitFor(() => expect(firstCard).toHaveFocus());

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("First")).not.toBeInTheDocument();
    });
  });

  it("does not trigger hotkeys while typing in an editable field", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ToastStack />
        <input aria-label="Search" />
      </>
    );
    act(() => {
      toast.message("Stored", { duration: 0 });
    });
    const card = (await screen.findByText("Stored")).closest(
      "[data-toast-id]"
    ) as HTMLElement;
    const input = screen.getByLabelText("Search");
    await user.click(input);
    await user.keyboard("{Alt>}t{/Alt}");
    expect(card).not.toHaveFocus();
  });

  it("supports Toaster alias and custom labels", async () => {
    render(
      <Toaster label="Activity" closeButtonLabel="Close alert" hotkey={null} />
    );
    act(() => {
      toast.message("Saved", { duration: 0 });
    });
    const region = await screen.findByRole("region", { name: "Activity" });
    expect(region).not.toHaveAttribute("aria-keyshortcuts");
    expect(
      screen.getByRole("button", { name: "Close alert" })
    ).toBeInTheDocument();
  });

  it("dismisses toasts without showing close buttons when dismissible=false", async () => {
    render(<ToastHarness />);
    act(() => {
      toast.message("Pinned", { duration: 0, dismissible: false });
    });
    expect(await screen.findByText("Pinned")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Dismiss notification" })
    ).not.toBeInTheDocument();
  });

  it("respects maxVisible while keeping queued toasts in the store", async () => {
    render(<ToastStack maxVisible={1} />);
    act(() => {
      toast.message("Visible", { duration: 0 });
      toast.message("Queued", { duration: 0 });
    });
    expect(await screen.findByText("Visible")).toBeInTheDocument();
    expect(screen.queryByText("Queued")).not.toBeInTheDocument();

    act(() => {
      toast.dismiss();
    });
    await waitFor(() => {
      expect(screen.queryByText("Visible")).not.toBeInTheDocument();
    });
  });
});

function toastStoreReset() {
  toastStore.reset();
}
