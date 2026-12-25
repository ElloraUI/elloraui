"use client";

import * as React from "react";
import {
  AnimatePresence,
  domMax,
  m,
  useDragControls,
} from "motion/react";

import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  motionMetrics,
  MotionProvider,
  transitions,
} from "../lib/motion-transitions";
import {
  clampMaxVisible,
  createToastHandle,
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  shouldDismissToastDrag,
  toastStore,
  type ToastActionOptions,
  type ToastDismissReason,
  type ToastHandle,
  type ToastItem,
  type ToastOptions,
  type ToastPosition,
  type ToastPromiseMessages,
  type ToastVariant,
} from "../lib/toast-store";

export type {
  ToastActionOptions,
  ToastDismissReason,
  ToastHandle,
  ToastItem,
  ToastOptions,
  ToastPosition,
  ToastPromiseMessages,
  ToastVariant,
};

const TOAST_POSITIONS: readonly ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function addToast(options: ToastOptions): ToastHandle {
  const item = toastStore.add(options);
  return createToastHandle(toastStore, item.id);
}

type ToastSugarOptions = Omit<ToastOptions, "title" | "variant">;

function toastPromise<T>(
  promise: PromiseLike<T>,
  messages: ToastPromiseMessages<T>
): Promise<T> {
  const loading = messages.loading;
  const handle = addToast({
    ...loading,
    variant: loading.variant ?? "loading",
    duration: loading.duration ?? 0,
  });
  const id = handle.id;

  return Promise.resolve(promise).then(
    (value) => {
      if (toastStore.has(id)) {
        const next =
          typeof messages.success === "function"
            ? messages.success(value)
            : messages.success;
        toastStore.update(id, {
          title: "",
          description: undefined,
          action: undefined,
          cancel: undefined,
          ...next,
          variant: next.variant ?? "success",
          duration: next.duration ?? motionMetrics.toastDefaultDuration,
        });
      }
      return value;
    },
    (error: unknown) => {
      if (toastStore.has(id)) {
        const next =
          typeof messages.error === "function"
            ? messages.error(error)
            : messages.error;
        toastStore.update(id, {
          title: "",
          description: undefined,
          action: undefined,
          cancel: undefined,
          ...next,
          variant: next.variant ?? "error",
          duration: next.duration ?? motionMetrics.toastDefaultDuration,
        });
      }
      throw error;
    }
  );
}

function showToast(options?: ToastOptions | string): ToastHandle {
  if (typeof options === "string") {
    return addToast({ title: options });
  }
  return addToast(options ?? {});
}

export interface ToastFunction {
  /** Show a toast. Passing an existing `id` updates that toast in place. */
  (options?: ToastOptions | string): ToastHandle;
  /** Convenience: success tone. */
  success: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Convenience: error tone (announced assertively). */
  error: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Convenience: informational tone. */
  info: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Convenience: warning tone. */
  warning: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Convenience: loading tone; persistent until updated or dismissed. */
  loading: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Convenience: neutral message tone. */
  message: (title: React.ReactNode, options?: ToastSugarOptions) => ToastHandle;
  /** Dismiss one toast, or every toast when `id` is omitted. */
  dismiss: (id?: string, reason?: ToastDismissReason) => void;
  /** Update a toast by id; returns `null` if it is no longer active. */
  update: (id: string, options: ToastOptions) => ToastHandle | null;
  /** Morph one toast from loading to success or error as a promise settles. */
  promise: <T>(
    promise: PromiseLike<T>,
    messages: ToastPromiseMessages<T>
  ) => Promise<T>;
}

/**
 * Imperative toast API. Call it from anywhere on the client; keep one
 * `<ToastStack />` (alias `<Toaster />`) mounted near the app root.
 */
export const toast: ToastFunction = Object.assign(showToast, {
  success: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "success" }),
  error: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "error" }),
  info: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "info" }),
  warning: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "warning" }),
  loading: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "loading", duration: 0 }),
  message: (title: React.ReactNode, options?: ToastSugarOptions) =>
    addToast({ ...options, title, variant: "neutral" }),
  dismiss: (id?: string, reason?: ToastDismissReason) => {
    toastStore.dismiss(id, reason);
  },
  update: (id: string, options: ToastOptions) => {
    const updated = toastStore.update(id, options);
    return updated ? createToastHandle(toastStore, id) : null;
  },
  promise: toastPromise,
}) as ToastFunction;

function ToastVariantIcon({ variant }: { variant: ToastVariant }) {
  const common = {
    "aria-hidden": true as const,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-[18px] shrink-0",
  };

  switch (variant) {
    case "success":
      return (
        <svg {...common} className={cn(common.className, "text-success")}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.4 2.4 4.6-5.3" />
        </svg>
      );
    case "error":
      return (
        <svg {...common} className={cn(common.className, "text-danger")}>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6M15 9l-6 6" />
        </svg>
      );
    case "warning":
      return (
        <svg {...common}>
          <path d="M10.3 4.2 2.9 17a1.6 1.6 0 0 0 1.4 2.4h15.4a1.6 1.6 0 0 0 1.4-2.4L13.7 4.2a1.9 1.9 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 16.5h.01" />
        </svg>
      );
    case "loading":
      return (
        <svg
          {...common}
          className={cn(common.className, "animate-spin motion-reduce:animate-none")}
        >
          <circle cx="12" cy="12" r="9" opacity="0.25" />
          <path d="M21 12a9 9 0 0 0-9-9" />
        </svg>
      );
    case "neutral":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v.01M12 11v5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      );
  }
}

function runToastAction(
  item: ToastItem,
  action: ToastActionOptions,
  reason: ToastDismissReason
): void {
  const dismiss = () => {
    toastStore.dismiss(item.id, reason);
  };

  try {
    const result = action.onClick?.();
    if (
      result &&
      typeof (result as PromiseLike<unknown>).then === "function"
    ) {
      void Promise.resolve(result).then(dismiss, dismiss);
    } else {
      dismiss();
    }
  } catch {
    dismiss();
  }
}

function toastPositionStyle(position: ToastPosition): React.CSSProperties {
  const style: React.CSSProperties = {};
  const isTop = position.startsWith("top");

  if (isTop) {
    style.top = "max(1rem, env(safe-area-inset-top))";
  } else {
    style.bottom = "max(1rem, env(safe-area-inset-bottom))";
  }

  if (position.endsWith("left")) {
    style.left = "max(1rem, env(safe-area-inset-left))";
  } else if (position.endsWith("right")) {
    style.right = "max(1rem, env(safe-area-inset-right))";
  } else {
    style.left = "50%";
    style.transform = "translateX(-50%)";
  }

  return style;
}

const variantBorder: Record<ToastVariant, string> = {
  info: "border-line",
  neutral: "border-line",
  loading: "border-line",
  success: "border-success/35",
  warning: "border-line-strong",
  error: "border-danger/40",
};

interface ToastCardProps {
  item: ToastItem;
  index: number;
  y: number;
  scale: number;
  isTop: boolean;
  reduced: boolean;
  closeButtonLabel: string;
  cardRef: (node: HTMLElement | null) => void;
}

function ToastCard({
  item,
  index,
  y,
  scale,
  isTop,
  reduced,
  closeButtonLabel,
  cardRef,
}: ToastCardProps) {
  const dragControls = useDragControls();
  const [dragging, setDragging] = React.useState(false);
  const isAlert = item.variant === "error";

  React.useEffect(() => {
    const source = `toast-drag:${item.id}`;
    toastStore.setHold(source, dragging);
    return () => {
      toastStore.setHold(source, false);
    };
  }, [dragging, item.id]);

  const titleKey =
    typeof item.title === "string" || typeof item.title === "number"
      ? String(item.title)
      : "";
  const descriptionKey =
    typeof item.description === "string" ||
    typeof item.description === "number"
      ? String(item.description)
      : "";
  const contentKey = `${item.variant}|${titleKey}|${descriptionKey}`;

  const enterOffset = isTop ? -12 : 12;
  const exitOffset = isTop ? -10 : 10;

  return (
    <m.div
      ref={cardRef}
      data-toast-id={item.id}
      data-slot="toast"
      data-variant={item.variant}
      role={isAlert ? "alert" : "status"}
      aria-live={isAlert ? "assertive" : "polite"}
      aria-atomic="true"
      tabIndex={-1}
      drag="x"
      dragListener={false}
      dragControls={dragControls}
      dragSnapToOrigin
      dragElastic={0.12}
      dragMomentum={false}
      onPointerDown={(event) => {
        const target = event.target as Element | null;
        if (
          target?.closest(
            "button, a, input, textarea, select, [role='button'], [contenteditable='true']"
          )
        ) {
          return;
        }
        if (typeof event.button === "number" && event.button !== 0) return;
        dragControls.start(event);
      }}
      onDragStart={() => setDragging(true)}
      onDragEnd={(_event, info) => {
        setDragging(false);
        if (
          shouldDismissToastDrag({
            offsetX: info.offset.x,
            velocityX: info.velocity.x,
          })
        ) {
          toastStore.dismiss(item.id, "swipe");
        }
      }}
      initial={
        reduced
          ? false
          : { opacity: 0, y: y + enterOffset, scale: scale * 0.96 }
      }
      animate={{ opacity: 1, y, scale }}
      exit={
        reduced
          ? { opacity: 0, transition: transitions.instant }
          : {
              opacity: 0,
              y: y + exitOffset,
              scale: scale * 0.96,
              transition: transitions.exit,
            }
      }
      transition={reduced ? transitions.instant : transitions.stack}
      layout={reduced ? false : "size"}
      className={cn(
        "pointer-events-auto absolute inset-x-0 touch-pan-y select-none rounded-xl border bg-surface text-foreground shadow-lg",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
        variantBorder[item.variant],
        item.className
      )}
      style={{
        top: isTop ? 0 : undefined,
        bottom: isTop ? undefined : 0,
        zIndex: index + 1,
        // Inline radius token resists Motion's layout scale; shadow stays in
        // the class list because the box-shadow corrector cannot parse var().
        borderRadius: "var(--radius-xl)",
      }}
    >
      <div className="flex items-start gap-3 p-3.5 sm:p-4">
        <span className="mt-0.5 inline-flex shrink-0 items-center justify-center text-muted">
          {item.icon ?? (
            <AnimatePresence initial={false} mode="wait">
              <m.span
                key={item.variant}
                initial={reduced ? false : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  reduced
                    ? { opacity: 0, transition: transitions.instant }
                    : {
                        opacity: 0,
                        scale: 0.7,
                        transition: transitions.fast,
                      }
                }
                transition={reduced ? transitions.instant : transitions.fast}
                className="inline-flex"
              >
                <ToastVariantIcon variant={item.variant} />
              </m.span>
            </AnimatePresence>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <AnimatePresence initial={false} mode="wait">
            <m.div
              key={contentKey}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reduced
                  ? { opacity: 0, transition: transitions.instant }
                  : {
                      opacity: 0,
                      y: -4,
                      transition: transitions.fast,
                    }
              }
              transition={reduced ? transitions.instant : transitions.fast}
            >
              {item.title ? (
                <p className="text-sm font-medium leading-5 text-foreground">
                  {item.title}
                </p>
              ) : null}
              {item.description ? (
                <p className="mt-0.5 text-[13px] leading-5 text-muted">
                  {item.description}
                </p>
              ) : null}
            </m.div>
          </AnimatePresence>

          {item.action || item.cancel ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {item.action ? (
                <button
                  type="button"
                  onClick={() => runToastAction(item, item.action!, "action")}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-lg bg-foreground px-3 text-[13px] font-medium text-background transition-opacity duration-fast ease-standard hover:opacity-90",
                    focusRing
                  )}
                >
                  {item.action.label}
                </button>
              ) : null}
              {item.cancel ? (
                <button
                  type="button"
                  onClick={() => runToastAction(item, item.cancel!, "cancel")}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-3 text-[13px] font-medium text-foreground transition-colors duration-fast ease-standard hover:bg-soft",
                    focusRing
                  )}
                >
                  {item.cancel.label}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {item.dismissible ? (
          <button
            type="button"
            aria-label={closeButtonLabel}
            onClick={() => toastStore.dismiss(item.id, "manual")}
            className={cn(
              "-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors duration-fast ease-standard hover:bg-soft hover:text-foreground",
              focusRing
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="size-4"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        ) : null}
      </div>
    </m.div>
  );
}

interface ToastGroupProps {
  position: ToastPosition;
  items: ToastItem[];
  reduced: boolean;
  closeButtonLabel: string;
}

function ToastGroup({
  position,
  items,
  reduced,
  closeButtonLabel,
}: ToastGroupProps) {
  const [hovered, setHovered] = React.useState(false);
  const [focusWithin, setFocusWithin] = React.useState(false);
  const expanded = hovered || focusWithin;
  const isTop = position.startsWith("top");

  const cardElements = React.useRef(new Map<string, HTMLElement>());
  const cardCallbacks = React.useRef(
    new Map<string, (node: HTMLElement | null) => void>()
  );
  const [heights, setHeights] = React.useState<Record<string, number>>({});

  React.useEffect(() => {
    const sourcePrefix = `toast-${position}`;
    toastStore.setHold(`${sourcePrefix}-hover`, hovered);
    return () => {
      toastStore.setHold(`${sourcePrefix}-hover`, false);
    };
  }, [hovered, position]);

  React.useEffect(() => {
    const sourcePrefix = `toast-${position}`;
    toastStore.setHold(`${sourcePrefix}-focus`, focusWithin);
    return () => {
      toastStore.setHold(`${sourcePrefix}-focus`, false);
    };
  }, [focusWithin, position]);

  React.useEffect(() => {
    const sourcePrefix = `toast-${position}`;
    toastStore.setHold(`${sourcePrefix}-pile`, expanded);
    return () => {
      toastStore.setHold(`${sourcePrefix}-pile`, false);
    };
  }, [expanded, position]);

  const measure = React.useCallback(() => {
    setHeights((previous) => {
      let changed = false;
      const next = { ...previous };

      for (const [id, element] of cardElements.current) {
        const rect = element.getBoundingClientRect();
        const height = rect.height || element.offsetHeight;
        if (height > 0 && Math.abs((next[id] ?? 0) - height) > 0.5) {
          next[id] = height;
          changed = true;
        }
      }

      return changed ? next : previous;
    });
  }, []);

  useIsoLayoutEffect(() => {
    measure();
  }, [items, measure]);

  React.useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    for (const element of cardElements.current.values()) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items, measure]);

  const getCardRef = React.useCallback(
    (id: string) => {
      let callback = cardCallbacks.current.get(id);
      if (!callback) {
        callback = (node: HTMLElement | null) => {
          if (node) cardElements.current.set(id, node);
          else {
            cardElements.current.delete(id);
            cardCallbacks.current.delete(id);
          }
        };
        cardCallbacks.current.set(id, callback);
      }
      return callback;
    },
    []
  );

  const count = items.length;
  const heightsArray = items.map(
    (item) => heights[item.id] ?? motionMetrics.toastFallbackHeight
  );
  const frontHeight =
    heightsArray[heightsArray.length - 1] ?? motionMetrics.toastFallbackHeight;
  const expandedHeight =
    heightsArray.reduce((total, height) => total + height, 0) +
    Math.max(0, count - 1) * motionMetrics.toastExpandedGap;
  const collapsedHeight =
    frontHeight +
    Math.max(0, count - 1) * motionMetrics.toastCollapsedStep;
  const stackHeight = count > 0 ? (expanded ? expandedHeight : collapsedHeight) : 0;

  const positionStyle = toastPositionStyle(position);

  return (
    <div
      data-slot="toast-position"
      data-position={position}
      style={positionStyle}
      className="pointer-events-none fixed z-toast w-[calc(100vw-2rem)] sm:w-96"
    >
      <m.div
        data-slot="toast-stack-list"
        initial={false}
        animate={{ height: stackHeight }}
        transition={reduced ? transitions.instant : transitions.stack}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerCancel={() => setHovered(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setFocusWithin(false);
          }
        }}
        className="pointer-events-none relative w-full"
      >
        <AnimatePresence initial={false}>
          {items.map((item, index) => {
            const depth = count - 1 - index;
            let y: number;
            let scale: number;

            if (expanded) {
              const newerHeight = heightsArray
                .slice(index + 1)
                .reduce((total, height) => total + height, 0);
              const offset =
                newerHeight + depth * motionMetrics.toastExpandedGap;
              y = isTop ? offset : -offset;
              scale = 1;
            } else {
              y =
                (isTop ? 1 : -1) *
                depth *
                motionMetrics.toastCollapsedStep;
              scale = 1 - depth * motionMetrics.toastStackScaleStep;
            }

            return (
              <ToastCard
                key={item.id}
                item={item}
                index={index}
                y={y}
                scale={scale}
                isTop={isTop}
                reduced={reduced}
                closeButtonLabel={closeButtonLabel}
                cardRef={getCardRef(item.id)}
              />
            );
          })}
        </AnimatePresence>
      </m.div>
    </div>
  );
}

export interface ToastStackProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "children" | "role" | "aria-label"
  > {
  /** Default viewport corner for toasts without a per-toast `position`. */
  position?: ToastPosition;
  /** Visible cards before extra toasts wait in a FIFO queue. Defaults to 3. */
  maxVisible?: number;
  /** Accessible name for the notification region. */
  label?: string;
  /** Global shortcut that focuses the newest toast. `null` disables it. Defaults to `"Alt+T"`. */
  hotkey?: string | null;
  /** Accessible label for each toast's close button. */
  closeButtonLabel?: string;
}

/**
 * ToastStack — the live notification region for the imperative `toast()` API.
 *
 * Toasts originate from a corner or edge, collapse into a compact pile while
 * idle and fan out on hover or focus. Each card can be swiped away with a
 * distance or velocity threshold, while auto-dismiss timers pause on hover,
 * focus, an open pile, dragging and hidden tabs. Extra toasts queue FIFO.
 */
export const ToastStack = React.forwardRef<HTMLDivElement, ToastStackProps>(
  function ToastStack(
    {
      position = "bottom-right",
      maxVisible = 3,
      label = "Notifications",
      hotkey = "Alt+T",
      closeButtonLabel = "Dismiss notification",
      className,
      onKeyDown,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const wrapperRef = React.useRef<HTMLDivElement | null>(null);
    const snapshot = React.useSyncExternalStore(
      toastStore.subscribe,
      toastStore.getSnapshot,
      toastStore.getServerSnapshot
    );
    const limit = clampMaxVisible(maxVisible);
    const visible = React.useMemo(
      () => snapshot.toasts.slice(0, limit),
      [snapshot.toasts, limit]
    );
    const visibleRef = React.useRef(visible);
    visibleRef.current = visible;

    const setWrapperRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        wrapperRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [ref]
    );

    useIsoLayoutEffect(() => {
      toastStore.setMaxVisible(limit);
    }, [limit]);

    React.useEffect(() => {
      const syncVisibility = () => {
        toastStore.setHold(
          "toast-visibility",
          document.visibilityState === "hidden"
        );
      };
      syncVisibility();
      document.addEventListener("visibilitychange", syncVisibility);
      return () => {
        document.removeEventListener("visibilitychange", syncVisibility);
        toastStore.setHold("toast-visibility", false);
      };
    }, []);

    const hotkeySpec = React.useMemo(
      () => (hotkey ? parseHotkey(hotkey) : null),
      [hotkey]
    );

    const focusToast = React.useCallback((id: string | null) => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      if (id) {
        const cards = wrapper.querySelectorAll<HTMLElement>("[data-toast-id]");
        for (const card of Array.from(cards)) {
          if (card.dataset.toastId === id) {
            card.focus({ preventScroll: true });
            return;
          }
        }
      }

      wrapper.focus({ preventScroll: true });
    }, []);

    const focusNewestToast = React.useCallback(() => {
      const newest = visibleRef.current[visibleRef.current.length - 1];
      focusToast(newest?.id ?? null);
    }, [focusToast]);

    React.useEffect(() => {
      if (!hotkeySpec) return;

      const handleGlobalKeyDown = (event: KeyboardEvent) => {
        if (isEditableTarget(event.target)) return;
        if (!matchesHotkey(event, hotkeySpec)) return;
        event.preventDefault();
        focusNewestToast();
      };

      window.addEventListener("keydown", handleGlobalKeyDown);
      return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }, [hotkeySpec, focusNewestToast]);

    const grouped = React.useMemo(() => {
      const map = new Map<ToastPosition, ToastItem[]>();
      for (const item of visible) {
        const itemPosition = item.position ?? position;
        const list = map.get(itemPosition);
        if (list) list.push(item);
        else map.set(itemPosition, [item]);
      }
      return map;
    }, [visible, position]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Escape") return;

      const target = event.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>("[data-toast-id]");
      const fallback =
        visibleRef.current[visibleRef.current.length - 1]?.id ?? null;
      const id = card?.dataset.toastId ?? fallback;
      if (!id) return;

      event.preventDefault();
      event.stopPropagation();
      const remaining = visibleRef.current.filter((item) => item.id !== id);
      const nextId = remaining[remaining.length - 1]?.id ?? null;
      toastStore.dismiss(id, "manual");
      window.requestAnimationFrame(() => focusToast(nextId));
    };

    return (
      <MotionProvider features={domMax}>
        <div
          ref={setWrapperRef}
          {...props}
          role="region"
          aria-label={label}
          aria-keyshortcuts={hotkey || undefined}
          tabIndex={-1}
          data-slot="toast-stack"
          onKeyDown={handleKeyDown}
          className={cn(
            "pointer-events-none fixed inset-0 z-toast outline-none",
            className
          )}
        >
          {TOAST_POSITIONS.map((groupPosition) => (
            <ToastGroup
              key={groupPosition}
              position={groupPosition}
              items={grouped.get(groupPosition) ?? []}
              reduced={reduced}
              closeButtonLabel={closeButtonLabel}
            />
          ))}
        </div>
      </MotionProvider>
    );
  }
);

export type ToasterProps = ToastStackProps;

/** Alias for `ToastStack` — the mounted region that renders `toast()` calls. */
export const Toaster = ToastStack;
