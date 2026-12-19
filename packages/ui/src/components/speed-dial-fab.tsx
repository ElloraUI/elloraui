"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { Portal } from "../lib/overlay";

/** One secondary action in the speed dial. */
export interface SpeedDialAction {
  /** Stable unique id. */
  id: string;
  /** Tooltip/label text. */
  label: string;
  /** Action icon. */
  icon: LucideIcon;
  /** Invoked when the action is chosen. */
  onClick?: () => void;
}

export interface SpeedDialFabProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Actions revealed when the FAB opens (3–5 recommended). */
  actions: SpeedDialAction[];
  /** Layout direction of the action fan; `arc` fans a quarter circle. */
  direction?: "up" | "down" | "left" | "right" | "arc";
  /** Viewport corner when `fixed` is true. */
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  /** Optional dimmed scrim behind the open dial. */
  scrim?: boolean;
  /** Position the dial fixed to a viewport corner. Set false for inline demos. */
  fixed?: boolean;
  /** Accessible label for the main FAB. */
  label?: string;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
}

const positionClasses: Record<
  NonNullable<SpeedDialFabProps["position"]>,
  string
> = {
  "bottom-right": "bottom-6 right-6",
  "bottom-left": "bottom-6 left-6",
  "top-right": "top-6 right-6",
  "top-left": "top-6 left-6",
};

const arcStartAngle: Record<
  NonNullable<SpeedDialFabProps["position"]>,
  number
> = {
  "bottom-right": Math.PI,
  "bottom-left": -Math.PI / 2,
  "top-right": Math.PI / 2,
  "top-left": 0,
};

function actionOffset(
  index: number,
  total: number,
  direction: NonNullable<SpeedDialFabProps["direction"]>,
  position: NonNullable<SpeedDialFabProps["position"]>
): { x: number; y: number } {
  if (direction === "up") return { x: 0, y: -(index + 1) * 56 };
  if (direction === "down") return { x: 0, y: (index + 1) * 56 };
  if (direction === "left") return { x: -(index + 1) * 56, y: 0 };
  if (direction === "right") return { x: (index + 1) * 56, y: 0 };

  const radius = 68 + Math.max(0, total - 2) * 7;
  const angle =
    arcStartAngle[position] +
    (Math.PI / 2) * (index / Math.max(total - 1, 1));
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

/**
 * SpeedDialFab — a floating action button whose secondary actions fan out
 * with a staggered spring-like transition. The plus rotates into a close X;
 * Escape and outside presses close the menu and restore focus to the FAB.
 */
export const SpeedDialFab = React.forwardRef<HTMLButtonElement, SpeedDialFabProps>(
  function SpeedDialFab(
    {
      className,
      actions,
      direction = "up",
      position = "bottom-right",
      scrim = false,
      fixed = true,
      label = "Actions",
      open,
      defaultOpen = false,
      onOpenChange,
      ...props
    },
    ref
  ) {
    const menuId = `${useLabelId()}-speed-dial`;
    const [isOpen, setOpen] = useControllableState<boolean>({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: "SpeedDialFab",
    });
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const fabRef = React.useRef<HTMLButtonElement | null>(null);
    const actionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

    const setFabRef = React.useCallback(
      (node: HTMLButtonElement | null) => {
        fabRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      },
      [ref]
    );

    React.useEffect(() => {
      if (!isOpen) return;
      const onPointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setOpen(false);
          fabRef.current?.focus();
        }
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          fabRef.current?.focus();
        }
      };
      document.addEventListener("pointerdown", onPointerDown, true);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown, true);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [isOpen, setOpen]);

    React.useEffect(() => {
      if (!isOpen) return;
      const frame = window.requestAnimationFrame(() => {
        actionRefs.current[0]?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }, [isOpen]);

    const closeAndFocus = () => {
      setOpen(false);
      window.requestAnimationFrame(() => fabRef.current?.focus());
    };

    const side = position === "bottom-right" || position === "top-right" ? "left" : "right";

    return (
      <>
        {scrim && isOpen && fixed ? (
          <Portal>
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[54] bg-foreground/15 backdrop-blur-[1px] motion-reduce:backdrop-blur-none"
            />
          </Portal>
        ) : null}
        <div
          ref={rootRef}
          className={cn(
            fixed
              ? cn("fixed z-[55]", positionClasses[position])
              : "relative z-[1]",
            "inline-flex size-14 items-center justify-center",
            className
          )}
          {...props}
        >
          <div
            id={menuId}
            role="menu"
            aria-label={label}
            aria-hidden={!isOpen}
            onKeyDown={(event) => {
              if (!isOpen || actions.length === 0) return;
              const currentIndex = actionRefs.current.findIndex(
                (node) => node === document.activeElement
              );
              let nextIndex: number | null = null;
              if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                nextIndex = (currentIndex + 1 + actions.length) % actions.length;
              } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                nextIndex =
                  (currentIndex - 1 + actions.length) % actions.length;
              } else if (event.key === "Home") {
                nextIndex = 0;
              } else if (event.key === "End") {
                nextIndex = actions.length - 1;
              }
              if (nextIndex === null) return;
              event.preventDefault();
              actionRefs.current[nextIndex]?.focus();
            }}
            className="pointer-events-none absolute inset-0"
          >
            {actions.map((action, index) => {
              const Icon = action.icon;
              const offset = actionOffset(index, actions.length, direction, position);
              const delay = isOpen
                ? Math.min(index, 5) * 28
                : Math.max(0, actions.length - 1 - index) * 20;
              return (
                <div
                  key={action.id}
                  className={cn(
                    "absolute left-1/2 top-1/2",
                    "transition-[transform,opacity] duration-slow ease-spring-soft motion-reduce:transition-none",
                    isOpen ? "pointer-events-auto" : "pointer-events-none"
                  )}
                  style={{
                    transform: isOpen
                      ? `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(1)`
                      : "translate(-50%, -50%) translate(0px, 0px) scale(0.45)",
                    opacity: isOpen ? 1 : 0,
                    transitionDelay: `${delay}ms`,
                  }}
                >
                  <button
                    ref={(node) => {
                      actionRefs.current[index] = node;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={isOpen ? 0 : -1}
                    aria-label={action.label}
                    onClick={() => {
                      action.onClick?.();
                      closeAndFocus();
                    }}
                    className={cn(
                      "peer inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition-[color,border-color,transform] duration-fast hover:border-line-strong hover:text-foreground active:scale-95 motion-reduce:transition-none",
                      focusRing
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </button>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-1/2 z-[1] -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-foreground shadow-sm transition-[opacity,transform] duration-base ease-out",
                      side === "left" ? "right-full mr-2" : "left-full ml-2",
                      isOpen
                        ? "translate-x-0 opacity-100"
                        : side === "left"
                          ? "translate-x-1 opacity-0"
                          : "-translate-x-1 opacity-0"
                    )}
                    style={{ transitionDelay: isOpen ? `${delay + 40}ms` : "0ms" }}
                  >
                    {action.label}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            ref={setFabRef}
            type="button"
            aria-label={isOpen ? "Close actions" : label}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={menuId}
            onClick={() => setOpen(!isOpen)}
            className={cn(
              "relative z-[2] inline-flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-[transform,background-color] duration-base ease-out active:scale-[0.96] motion-reduce:transition-none",
              focusRing
            )}
          >
            <Plus
              className={cn(
                "size-5 transition-transform duration-slow ease-spring-soft motion-reduce:transition-none",
                isOpen && "rotate-45"
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </>
    );
  }
);
