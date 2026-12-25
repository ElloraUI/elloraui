import type * as React from "react";

import { motionMetrics } from "./motion-transitions";

/**
 * Framework-agnostic toast queue, timer manager and dedupe/update store.
 *
 * The store is intentionally pure (no React, no DOM) so the FIFO queue,
 * pause/resume timer math and id-based updates can be unit-tested with fake
 * clocks. `ToastStack` subscribes to it through `useSyncExternalStore`.
 */

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ToastVariant =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "loading"
  | "neutral";

export type ToastDismissReason =
  | "manual"
  | "auto"
  | "action"
  | "cancel"
  | "swipe";

export interface ToastActionOptions {
  /** Visible button label. */
  label: string;
  /** Invoked when the action button is pressed. The toast dismisses afterwards. */
  onClick?: () => void | Promise<void>;
}

export interface ToastOptions {
  /** Stable id. Reusing an existing id updates that toast in place (dedupe). */
  id?: string;
  /** Headline. */
  title?: React.ReactNode;
  /** Optional supporting text. */
  description?: React.ReactNode;
  /** Visual tone and icon. Defaults to `"info"`. */
  variant?: ToastVariant;
  /**
   * Auto-dismiss delay in milliseconds. `0`, negative or `Infinity` keeps the
   * toast until it is dismissed. Defaults to 4500ms.
   */
  duration?: number;
  /** Override the position prop of the mounted `ToastStack`. */
  position?: ToastPosition;
  /** Primary action button. */
  action?: ToastActionOptions;
  /** Secondary/cancel button; runs its handler and dismisses the toast. */
  cancel?: ToastActionOptions;
  /** Show the close button. Defaults to true. */
  dismissible?: boolean;
  /** Replace the variant icon. */
  icon?: React.ReactNode;
  /** Extra classes for this toast. */
  className?: string;
  /** Called whenever the toast leaves the stack. */
  onDismiss?: (reason: ToastDismissReason) => void;
  /** Called when the toast dismisses itself after its timer expires. */
  onAutoClose?: () => void;
}

export interface ToastItem {
  readonly id: string;
  readonly title: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly variant: ToastVariant;
  readonly duration: number;
  readonly position?: ToastPosition;
  readonly action?: ToastActionOptions;
  readonly cancel?: ToastActionOptions;
  readonly dismissible: boolean;
  readonly icon?: React.ReactNode;
  readonly className?: string;
  readonly onDismiss?: (reason: ToastDismissReason) => void;
  readonly onAutoClose?: () => void;
  readonly createdAt: number;
  readonly sequence: number;
}

export interface ToastStoreSnapshot {
  readonly toasts: readonly ToastItem[];
}

export interface ToastHandle {
  /** The toast id, useful for later updates or dismissal. */
  readonly id: string;
  /** Update this toast in place. Reuses the same id and morphs content. */
  update: (options: ToastOptions) => ToastHandle | null;
  /** Dismiss this toast immediately. */
  dismiss: (reason?: ToastDismissReason) => void;
}

export interface ToastPromiseMessages<T> {
  /** Shown immediately. Defaults to variant `"loading"` and no auto-dismiss. */
  loading: ToastOptions;
  /** Applied when the promise resolves. */
  success: ToastOptions | ((value: T) => ToastOptions);
  /** Applied when the promise rejects. */
  error: ToastOptions | ((error: unknown) => ToastOptions);
}

export interface ToastStoreOptions {
  /** Maximum visible toasts; extras wait in a FIFO queue. Defaults to 3. */
  maxVisible?: number;
  /** Clock used for remaining-time math (defaults to `Date.now`). */
  now?: () => number;
  /** Scheduler injection for tests. */
  setTimeout?: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>;
  /** Cancellation injection for tests. */
  clearTimeout?: (handle: ReturnType<typeof setTimeout>) => void;
  /** Id generator injection for tests. */
  createId?: () => string;
}

interface RunningTimer {
  handle: ReturnType<typeof setTimeout>;
  startedAt: number;
}

const EMPTY_SNAPSHOT: ToastStoreSnapshot = Object.freeze({
  toasts: Object.freeze([]),
});

function normalizeDuration(value: number | undefined): number {
  if (value === undefined) return motionMetrics.toastDefaultDuration;
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  return value;
}

function hasOwn(options: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(options, key);
}

export function clampMaxVisible(value: number): number {
  if (!Number.isFinite(value)) return 3;
  return Math.max(1, Math.floor(value));
}

/** Visible toasts are always the oldest active toasts up to `maxVisible`. */
export function visibleToastIds(
  items: readonly ToastItem[],
  maxVisible: number
): string[] {
  return items.slice(0, clampMaxVisible(maxVisible)).map((item) => item.id);
}

/** Pure queue helper: which items are currently visible vs queued. */
export function partitionToastQueue(
  items: readonly ToastItem[],
  maxVisible: number
): { visible: ToastItem[]; queued: ToastItem[] } {
  const limit = clampMaxVisible(maxVisible);
  return {
    visible: items.slice(0, limit),
    queued: items.slice(limit),
  };
}

/** Gesture threshold decision for swipe-to-dismiss toasts. */
export function shouldDismissToastDrag({
  offsetX,
  velocityX,
  distance = motionMetrics.toastSwipeDistance,
  velocity = motionMetrics.toastSwipeVelocity,
}: {
  offsetX: number;
  velocityX: number;
  distance?: number;
  velocity?: number;
}): boolean {
  return Math.abs(offsetX) >= distance || Math.abs(velocityX) >= velocity;
}

export interface HotkeySpec {
  key: string;
  alt: boolean;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
}

/** Parse strings like `"Alt+T"` or `"Control+Shift+J"`. */
export function parseHotkey(input: string): HotkeySpec | null {
  if (!input || !input.trim()) return null;

  const spec: HotkeySpec = {
    key: "",
    alt: false,
    ctrl: false,
    meta: false,
    shift: false,
  };

  for (const rawToken of input.split("+")) {
    const token = rawToken.trim().toLowerCase();
    if (!token) return null;

    switch (token) {
      case "alt":
      case "option":
        spec.alt = true;
        break;
      case "ctrl":
      case "control":
        spec.ctrl = true;
        break;
      case "meta":
      case "cmd":
      case "command":
        spec.meta = true;
        break;
      case "shift":
        spec.shift = true;
        break;
      default:
        if (spec.key) return null;
        spec.key = token === "space" ? " " : token;
    }
  }

  return spec.key ? spec : null;
}

export function matchesHotkey(
  event: Pick<
    KeyboardEvent,
    "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey"
  > & { code?: string },
  spec: HotkeySpec
): boolean {
  const eventKey = event.key.toLowerCase();
  const expectedKey = spec.key === " " ? " " : spec.key;
  const modifiersMatch =
    event.altKey === spec.alt &&
    event.ctrlKey === spec.ctrl &&
    event.metaKey === spec.meta &&
    event.shiftKey === spec.shift;

  if (!modifiersMatch) return false;
  if (eventKey === expectedKey) return true;

  // Option/Alt on macOS rewrites `event.key` (Option+T → "†"). Fall back to
  // the physical key code for single-character shortcuts.
  if (spec.key.length === 1 && event.code) {
    const letter = spec.key.toUpperCase();
    if (/^[a-z]$/.test(spec.key) && event.code === `Key${letter}`) return true;
    if (/^[0-9]$/.test(spec.key) && event.code === `Digit${spec.key}`) return true;
  }

  return false;
}

/** True when keyboard focus is inside a field where shortcuts should not fire. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === "undefined" || !(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return target.closest("[contenteditable='true'], [contenteditable='']") !== null;
}

export class ToastStore {
  private items: ToastItem[] = [];
  private snapshot: ToastStoreSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<() => void>();
  private running = new Map<string, RunningTimer>();
  private remaining = new Map<string, number>();
  private holds = new Set<string>();
  private sequence = 0;
  private idCounter = 0;
  private maxVisibleLimit: number;

  private readonly now: () => number;
  private readonly schedule: (
    callback: () => void,
    ms: number
  ) => ReturnType<typeof setTimeout>;
  private readonly cancel: (handle: ReturnType<typeof setTimeout>) => void;
  private readonly createId: () => string;

  constructor(options: ToastStoreOptions = {}) {
    this.maxVisibleLimit = clampMaxVisible(options.maxVisible ?? 3);
    this.now = options.now ?? (() => Date.now());
    this.schedule =
      options.setTimeout ??
      ((callback, ms) => globalThis.setTimeout(callback, ms));
    this.cancel =
      options.clearTimeout ??
      ((handle) => globalThis.clearTimeout(handle));
    this.createId =
      options.createId ?? (() => `ellora-toast-${++this.idCounter}`);
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): ToastStoreSnapshot => this.snapshot;

  getServerSnapshot = (): ToastStoreSnapshot => EMPTY_SNAPSHOT;

  getMaxVisible = (): number => this.maxVisibleLimit;

  has = (id: string): boolean => this.items.some((item) => item.id === id);

  private commit(next: ToastItem[]): void {
    this.items = next;
    this.snapshot = Object.freeze({
      toasts: Object.freeze([...next]),
    });
    for (const listener of Array.from(this.listeners)) {
      listener();
    }
  }

  private shouldRun(id: string): boolean {
    if (this.holds.size > 0) return false;
    const remaining = this.remaining.get(id) ?? 0;
    if (remaining <= 0) return false;
    const index = this.items.findIndex((item) => item.id === id);
    return index >= 0 && index < this.maxVisibleLimit;
  }

  private stopTimer(id: string, consumeElapsed: boolean): void {
    const timer = this.running.get(id);
    if (!timer) return;
    this.cancel(timer.handle);
    this.running.delete(id);

    if (consumeElapsed) {
      const elapsed = Math.max(0, this.now() - timer.startedAt);
      const remaining = this.remaining.get(id) ?? 0;
      this.remaining.set(id, Math.max(0, remaining - elapsed));
    }
  }

  private startTimer(id: string): void {
    if (this.running.has(id) || !this.shouldRun(id)) return;

    const remaining = this.remaining.get(id) ?? 0;
    const startedAt = this.now();
    const handle: ReturnType<typeof setTimeout> = this.schedule(() => {
      const active = this.running.get(id);
      if (!active || active.handle !== handle) return;
      this.running.delete(id);
      this.remaining.set(id, 0);
      this.dismiss(id, "auto");
    }, remaining);

    this.running.set(id, { handle, startedAt });
  }

  private reconciling = false;

  private reconcileTimers(): void {
    if (this.reconciling) return;
    this.reconciling = true;

    try {
      const ids = new Set(this.items.map((item) => item.id));

      for (const id of Array.from(this.running.keys())) {
        if (!ids.has(id) || !this.shouldRun(id)) {
          this.stopTimer(id, true);
        }
      }

      // A hold can outlast a toast's remaining time. Once holds clear, any
      // visible timed toast whose remaining time reached zero dismisses now.
      if (this.holds.size === 0) {
        const expired = this.items.filter(
          (item, index) =>
            index < this.maxVisibleLimit &&
            item.duration > 0 &&
            (this.remaining.get(item.id) ?? 0) <= 0
        );
        for (const item of expired) {
          this.dismiss(item.id, "auto");
        }
      }

      for (const item of this.items) {
        if (this.shouldRun(item.id)) {
          this.startTimer(item.id);
        }
      }
    } finally {
      this.reconciling = false;
    }
  }

  /** Pause or resume all timers for a named reason (hover, focus, hidden tab). */
  setHold(source: string, active: boolean): void {
    const had = this.holds.has(source);
    if (active) this.holds.add(source);
    else this.holds.delete(source);
    if (had !== active) this.reconcileTimers();
  }

  setMaxVisible(value: number): void {
    const next = clampMaxVisible(value);
    if (next === this.maxVisibleLimit) return;
    this.maxVisibleLimit = next;
    this.reconcileTimers();
  }

  private buildItem(id: string, options: ToastOptions): ToastItem {
    const duration = normalizeDuration(options.duration);
    this.remaining.set(id, duration);
    return {
      id,
      title: options.title ?? "",
      description: options.description,
      variant: options.variant ?? "info",
      duration,
      position: options.position,
      action: options.action,
      cancel: options.cancel,
      dismissible: options.dismissible ?? true,
      icon: options.icon,
      className: options.className,
      onDismiss: options.onDismiss,
      onAutoClose: options.onAutoClose,
      createdAt: this.now(),
      sequence: ++this.sequence,
    };
  }

  private mergeItem(existing: ToastItem, options: ToastOptions): ToastItem {
    const duration = hasOwn(options, "duration")
      ? normalizeDuration(options.duration)
      : existing.duration;
    this.remaining.set(existing.id, duration);

    return {
      ...existing,
      title: hasOwn(options, "title")
        ? (options.title ?? "")
        : existing.title,
      description: hasOwn(options, "description")
        ? options.description
        : existing.description,
      variant: hasOwn(options, "variant")
        ? (options.variant ?? "info")
        : existing.variant,
      duration,
      position: hasOwn(options, "position")
        ? options.position
        : existing.position,
      action: hasOwn(options, "action") ? options.action : existing.action,
      cancel: hasOwn(options, "cancel") ? options.cancel : existing.cancel,
      dismissible: hasOwn(options, "dismissible")
        ? (options.dismissible ?? true)
        : existing.dismissible,
      icon: hasOwn(options, "icon") ? options.icon : existing.icon,
      className: hasOwn(options, "className")
        ? options.className
        : existing.className,
      onDismiss: hasOwn(options, "onDismiss")
        ? options.onDismiss
        : existing.onDismiss,
      onAutoClose: hasOwn(options, "onAutoClose")
        ? options.onAutoClose
        : existing.onAutoClose,
    };
  }

  /**
   * Add a toast, or update an existing toast when `options.id` matches.
   * Updating resets the toast's timer to its (new) duration.
   */
  add(options: ToastOptions = {}): ToastItem {
    const id = options.id ?? this.createId();
    const existingIndex = this.items.findIndex((item) => item.id === id);

    if (existingIndex >= 0) {
      this.stopTimer(id, false);
      const merged = this.mergeItem(this.items[existingIndex], options);
      const next = [...this.items];
      next[existingIndex] = merged;
      this.commit(next);
      this.reconcileTimers();
      return merged;
    }

    const item = this.buildItem(id, options);
    this.commit([...this.items, item]);
    this.reconcileTimers();
    return item;
  }

  /** Update an existing toast; returns `null` when the id is no longer active. */
  update(id: string, options: ToastOptions): ToastItem | null {
    if (!this.has(id)) return null;
    return this.add({ ...options, id });
  }

  /** Dismiss one toast by id, or all toasts when id is omitted. */
  dismiss(id?: string, reason: ToastDismissReason = "manual"): boolean {
    if (id === undefined) {
      const removed = [...this.items];
      if (removed.length === 0) return false;

      for (const item of removed) {
        this.stopTimer(item.id, false);
        this.remaining.delete(item.id);
      }
      this.commit([]);
      for (const item of removed) {
        item.onDismiss?.(reason);
      }
      return true;
    }

    const index = this.items.findIndex((item) => item.id === id);
    if (index < 0) return false;

    const [removed] = this.items.slice(index, index + 1);
    this.stopTimer(id, false);
    this.remaining.delete(id);
    this.commit(this.items.filter((item) => item.id !== id));
    this.reconcileTimers();

    removed.onDismiss?.(reason);
    if (reason === "auto") removed.onAutoClose?.();
    return true;
  }

  /** Remove every toast and release all pause holds (used by tests). */
  reset(): void {
    for (const timer of this.running.values()) {
      this.cancel(timer.handle);
    }
    this.running.clear();
    this.remaining.clear();
    this.holds.clear();
    this.items = [];
    this.sequence = 0;
    this.idCounter = 0;
    this.maxVisibleLimit = 3;
    this.snapshot = EMPTY_SNAPSHOT;
    for (const listener of Array.from(this.listeners)) {
      listener();
    }
  }
}

export const toastStore = new ToastStore();

export function createToastHandle(store: ToastStore, id: string): ToastHandle {
  return {
    id,
    update: (options) => {
      const updated = store.update(id, options);
      return updated ? createToastHandle(store, id) : null;
    },
    dismiss: (reason = "manual") => {
      store.dismiss(id, reason);
    },
  };
}
