"use client";

import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

import { Spinner } from "./spinner";

/**
 * Layered visual effects for Button. Effects are decorative, keep the label
 * readable and respect reduced motion.
 */
export type ButtonEffect =
  | "liquid"
  | "ripple"
  | "shine"
  | "spotlight"
  | "magnetic"
  | "glass"
  | "lift"
  | "pulse"
  | "orbit"
  | "fill";

const effectBase = "button-effect";

const buttonEffects: Record<ButtonEffect, string> = {
  liquid: `${effectBase} button-effect--liquid`,
  ripple: `${effectBase} button-effect--ripple`,
  shine: `${effectBase} button-effect--shine`,
  spotlight: `${effectBase} button-effect--spotlight`,
  magnetic: `${effectBase} button-effect--magnetic`,
  glass: `${effectBase} button-effect--glass`,
  lift: `${effectBase} button-effect--lift`,
  pulse: `${effectBase} button-effect--pulse`,
  orbit: `${effectBase} button-effect--orbit`,
  fill: `${effectBase} button-effect--fill`,
};

const buttonVariants = cva(
  [
    "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap",
    "rounded-lg font-medium",
    "transition-[background-color,color,border-color,opacity,box-shadow,transform,translate] duration-base ease-standard",
    "active:scale-[0.985]",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
    focusRing,
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground shadow-grid hover:opacity-90",
        secondary:
          "border border-line-strong bg-surface text-foreground hover:border-foreground",
        soft: "bg-soft text-foreground hover:bg-soft-strong",
        outline:
          "border border-line text-muted hover:border-line-strong hover:text-foreground",
        ghost: "text-muted hover:bg-soft hover:text-foreground",
        inverse:
          "bg-background text-foreground hover:opacity-90",
        danger: "bg-danger text-danger-foreground hover:opacity-90",
      },
      size: {
        xs: "h-8 rounded-md px-3 text-xs",
        sm: "h-9 px-4 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-[15px]",
        icon: "size-10",
      },
      effect: buttonEffects,
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<VariantProps<typeof buttonVariants>, "effect"> {
  /** Visual effect layered over the base variant. `glass` swaps in a translucent surface. */
  effect?: ButtonEffect | null;
  /** Render the children as the element itself (merges classes, styles, props and ref). */
  asChild?: boolean;
  /** Swaps the label for a spinner and marks the control busy. */
  loading?: boolean;
  /** Screen-reader label while loading. Only read when `loading` is true. */
  loadingLabel?: string;
}

type PointerHandler = React.PointerEventHandler<HTMLElement>;

type ButtonChildProps = {
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  "aria-busy"?: boolean;
  ref?: React.Ref<HTMLElement>;
  onPointerEnter?: PointerHandler;
  onPointerMove?: PointerHandler;
  onPointerLeave?: PointerHandler;
  onPointerCancel?: PointerHandler;
  onPointerDown?: PointerHandler;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function assignRef<T>(ref: React.Ref<T> | null | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    (ref as { current: T | null }).current = value;
  }
}

function chainHandlers<E extends React.SyntheticEvent>(
  ...handlers: Array<((event: E) => void) | null | undefined>
): ((event: E) => void) | undefined {
  const active = handlers.filter(
    (handler): handler is (event: E) => void => typeof handler === "function"
  );

  if (active.length === 0) return undefined;
  if (active.length === 1) return active[0];

  return (event: E) => {
    for (const handler of active) {
      handler(event);
    }
  };
}

function mergeSlotProps(
  slotProps: Record<string, unknown>,
  childProps: Record<string, unknown>
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...slotProps };

  for (const [key, childValue] of Object.entries(childProps)) {
    const slotValue = slotProps[key];

    if (
      key.startsWith("on") &&
      typeof slotValue === "function" &&
      typeof childValue === "function"
    ) {
      merged[key] = chainHandlers(
        childValue as (event: React.SyntheticEvent) => void,
        slotValue as (event: React.SyntheticEvent) => void
      );
    } else {
      merged[key] = childValue;
    }
  }

  return merged;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant,
      size,
      effect,
      asChild,
      loading = false,
      loadingLabel = "Loading",
      disabled,
      type = "button",
      children,
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
      onPointerCancel,
      onPointerDown,
      onKeyDown,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();
    const elementRef = React.useRef<HTMLElement | null>(null);
    const isDisabled = disabled || loading;

    const child =
      asChild && React.isValidElement(children)
        ? (children as React.ReactElement<ButtonChildProps>)
        : null;
    const childProps = child?.props;
    const childRef = ((childProps?.ref ??
      (child as unknown as { ref?: React.Ref<HTMLElement> } | null)?.ref) ??
      undefined) as React.Ref<HTMLElement> | undefined;

    const setElementRef = React.useCallback(
      (node: HTMLElement | null) => {
        elementRef.current = node;
        assignRef(ref, node as HTMLButtonElement | null);
      },
      [ref]
    );

    const setChildRef = React.useCallback(
      (node: HTMLElement | null) => {
        setElementRef(node);
        assignRef(childRef, node);
      },
      [childRef, setElementRef]
    );

    React.useEffect(() => {
      const element = elementRef.current;
      if (!element) return;

      if (effect !== "magnetic" || reducedMotion || isDisabled) {
        delete element.dataset.magnetized;
        element.style.removeProperty("--button-magnet-x");
        element.style.removeProperty("--button-magnet-y");
      }

      if (effect !== "spotlight" || reducedMotion || isDisabled) {
        element.style.removeProperty("--button-spot-x");
        element.style.removeProperty("--button-spot-y");
      }
    }, [effect, reducedMotion, isDisabled]);

    const effectHandlers: {
      onPointerEnter?: PointerHandler;
      onPointerMove?: PointerHandler;
      onPointerLeave?: PointerHandler;
      onPointerCancel?: PointerHandler;
      onPointerDown?: PointerHandler;
    } = {};
    let effectKeyDown:
      | React.KeyboardEventHandler<HTMLElement>
      | undefined;

    function appendRipple(
      element: HTMLElement,
      x: number,
      y: number,
      size: number
    ) {
      const ripple = document.createElement("span");
      ripple.className = "button-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.addEventListener("animationend", () => ripple.remove(), {
        once: true,
      });
      element.appendChild(ripple);
    }

    if (effect === "magnetic") {
      effectHandlers.onPointerMove = (event) => {
        if (reducedMotion || isDisabled || event.pointerType === "touch") {
          return;
        }

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const offsetX = clamp(
          (event.clientX - (rect.left + rect.width / 2)) * 0.24,
          -6,
          6
        );
        const offsetY = clamp(
          (event.clientY - (rect.top + rect.height / 2)) * 0.24,
          -6,
          6
        );

        element.dataset.magnetized = "true";
        element.style.setProperty("--button-magnet-x", `${offsetX.toFixed(2)}px`);
        element.style.setProperty("--button-magnet-y", `${offsetY.toFixed(2)}px`);
      };

      const resetMagnetic = (event: React.PointerEvent<HTMLElement>) => {
        const element = event.currentTarget;
        delete element.dataset.magnetized;
        element.style.removeProperty("--button-magnet-x");
        element.style.removeProperty("--button-magnet-y");
      };

      effectHandlers.onPointerLeave = resetMagnetic;
      effectHandlers.onPointerCancel = resetMagnetic;
    } else if (effect === "spotlight") {
      effectHandlers.onPointerMove = (event) => {
        if (reducedMotion || isDisabled || event.pointerType === "touch") {
          return;
        }

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const x = clamp(event.clientX - rect.left, 0, rect.width);
        const y = clamp(event.clientY - rect.top, 0, rect.height);

        element.style.setProperty("--button-spot-x", `${x}px`);
        element.style.setProperty("--button-spot-y", `${y}px`);
      };

      const resetSpotlight = (event: React.PointerEvent<HTMLElement>) => {
        const element = event.currentTarget;
        element.style.removeProperty("--button-spot-x");
        element.style.removeProperty("--button-spot-y");
      };

      effectHandlers.onPointerLeave = resetSpotlight;
      effectHandlers.onPointerCancel = resetSpotlight;
    } else if (effect === "ripple") {
      effectHandlers.onPointerDown = (event) => {
        if (reducedMotion || isDisabled || event.button !== 0) return;

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();
        const size = Math.round(Math.max(rect.width, rect.height) * 2.2) || 96;

        appendRipple(
          element,
          event.clientX - rect.left,
          event.clientY - rect.top,
          size
        );
      };

      effectKeyDown = (event) => {
        if (
          reducedMotion ||
          isDisabled ||
          event.repeat ||
          (event.key !== "Enter" && event.key !== " ")
        ) {
          return;
        }

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();
        const size = Math.round(Math.max(rect.width, rect.height) * 2.2) || 96;

        appendRipple(element, rect.width / 2, rect.height / 2, size);
      };
    }

    const classes = cn(
      buttonVariants({ variant, size, effect: effect ?? undefined }),
      className
    );

    if (child) {
      const childPropsRecord = childProps as Record<string, unknown>;
      const slotProps: Record<string, unknown> = {
        ...(props as Record<string, unknown>),
        onPointerEnter: chainHandlers(
          onPointerEnter as PointerHandler | undefined,
          effectHandlers.onPointerEnter
        ),
        onPointerMove: chainHandlers(
          onPointerMove as PointerHandler | undefined,
          effectHandlers.onPointerMove
        ),
        onPointerLeave: chainHandlers(
          onPointerLeave as PointerHandler | undefined,
          effectHandlers.onPointerLeave
        ),
        onPointerCancel: chainHandlers(
          onPointerCancel as PointerHandler | undefined,
          effectHandlers.onPointerCancel
        ),
        onPointerDown: chainHandlers(
          onPointerDown as PointerHandler | undefined,
          effectHandlers.onPointerDown
        ),
        onKeyDown: chainHandlers(
          onKeyDown as React.KeyboardEventHandler<HTMLElement> | undefined,
          effectKeyDown
        ),
      };

      const merged = mergeSlotProps(slotProps, childPropsRecord);

      merged.className = cn(classes, childPropsRecord.className as string | undefined);

      if (slotProps.style || childPropsRecord.style) {
        merged.style = {
          ...(slotProps.style as React.CSSProperties | undefined),
          ...(childPropsRecord.style as React.CSSProperties | undefined),
        };
      }

      merged.ref = setChildRef;
      merged["aria-busy"] = loading ? true : undefined;
      merged.disabled = isDisabled ? true : undefined;

      return React.cloneElement(
        child,
        merged as Partial<ButtonChildProps> & React.Attributes
      );
    }

    return (
      <button
        ref={setElementRef}
        type={type}
        className={classes}
        disabled={isDisabled}
        aria-busy={loading ? true : undefined}
        aria-label={loading ? loadingLabel : undefined}
        {...props}
        onPointerEnter={chainHandlers(
          onPointerEnter as PointerHandler | undefined,
          effectHandlers.onPointerEnter
        )}
        onPointerMove={chainHandlers(
          onPointerMove as PointerHandler | undefined,
          effectHandlers.onPointerMove
        )}
        onPointerLeave={chainHandlers(
          onPointerLeave as PointerHandler | undefined,
          effectHandlers.onPointerLeave
        )}
        onPointerCancel={chainHandlers(
          onPointerCancel as PointerHandler | undefined,
          effectHandlers.onPointerCancel
        )}
        onPointerDown={chainHandlers(
          onPointerDown as PointerHandler | undefined,
          effectHandlers.onPointerDown
        )}
        onKeyDown={chainHandlers(
          onKeyDown as React.KeyboardEventHandler<HTMLElement> | undefined,
          effectKeyDown
        )}
      >
        {loading ? <Spinner size={size === "lg" ? "md" : "sm"} /> : children}
      </button>
    );
  }
);

export { buttonVariants };
