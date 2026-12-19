"use client";

import * as React from "react";
import { AlertCircle, Check } from "lucide-react";

import { Button, type ButtonProps } from "./button";
import { Spinner } from "./spinner";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

export interface AsyncButtonProps
  extends Omit<ButtonProps, "onClick" | "loading" | "children"> {
  /** Default label shown in the idle state. */
  children: React.ReactNode;
  /** Promise-returning click handler; resolves to success, rejects to error. */
  onClick?: (
    event: React.MouseEvent<HTMLButtonElement>
  ) => void | Promise<unknown>;
  /** Label shown while the promise is pending. */
  loadingLabel?: string;
  /** Label shown briefly after the promise resolves. */
  successLabel?: string;
  /** Label shown briefly after the promise rejects. */
  errorLabel?: string;
  /** How long success/error stays visible before returning to idle, in ms. */
  resetDelay?: number;
}

type AsyncStatus = "idle" | "loading" | "success" | "error";

/**
 * AsyncButton — a state-machine button (idle → loading → success/error) with
 * cross-faded content, measured width easing and polite live announcements.
 */
export const AsyncButton = React.forwardRef<HTMLButtonElement, AsyncButtonProps>(
  function AsyncButton(
    {
      className,
      children,
      onClick,
      loadingLabel = "Saving…",
      successLabel = "Saved",
      errorLabel = "Try again",
      resetDelay = 1800,
      disabled,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const [status, setStatus] = React.useState<AsyncStatus>("idle");
    const statusRef = React.useRef(status);
    statusRef.current = status;
    const buttonRef = React.useRef<HTMLButtonElement | null>(null);
    const previousWidthRef = React.useRef<number | null>(null);
    const timerRef = React.useRef<number | null>(null);
    const mountedRef = React.useRef(true);

    const setButtonRef = React.useCallback(
      (node: HTMLButtonElement | null) => {
        buttonRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      },
      [ref]
    );

    const transitionTo = React.useCallback((next: AsyncStatus) => {
      previousWidthRef.current = buttonRef.current?.getBoundingClientRect().width ?? null;
      setStatus(next);
    }, []);

    const scheduleReset = React.useCallback(() => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        previousWidthRef.current =
          buttonRef.current?.getBoundingClientRect().width ?? null;
        setStatus("idle");
        timerRef.current = null;
      }, resetDelay);
    }, [resetDelay]);

    // Tween width from the previous content to the new content after layout.
    React.useLayoutEffect(() => {
      const button = buttonRef.current;
      const previous = previousWidthRef.current;
      if (!button) return;
      const next = button.getBoundingClientRect().width;
      previousWidthRef.current = next;
      if (reduced || !previous || next <= 0 || Math.abs(previous - next) < 0.5) {
        button.style.width = "";
        return;
      }
      if (typeof button.animate !== "function") return;
      button.style.overflow = "hidden";
      const animation = button.animate(
        [{ width: `${previous}px` }, { width: `${next}px` }],
        {
          duration: 320,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        }
      );
      animation.onfinish = () => {
        button.style.width = "";
        button.style.overflow = "";
      };
      return () => animation.cancel();
    }, [status, reduced]);

    React.useEffect(
      () => () => {
        mountedRef.current = false;
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      },
      []
    );

    const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || statusRef.current !== "idle") {
        event.preventDefault();
        return;
      }
      const result = onClick?.(event);
      if (result === undefined) {
        transitionTo("success");
        scheduleReset();
        return;
      }
      transitionTo("loading");
      try {
        await result;
        if (!mountedRef.current) return;
        transitionTo("success");
      } catch {
        if (!mountedRef.current) return;
        transitionTo("error");
      }
      scheduleReset();
    };

    const statusMessage =
      status === "loading"
        ? loadingLabel
        : status === "success"
          ? successLabel
          : status === "error"
            ? errorLabel
            : "";

    const content = (
      <span className="relative inline-flex items-center justify-center whitespace-nowrap">
        <span
          aria-hidden={status !== "idle"}
          className={cn(
            "inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-base ease-out motion-reduce:transition-none",
            status === "idle"
              ? "scale-100 opacity-100 blur-0"
              : "pointer-events-none absolute scale-95 opacity-0 blur-[2px]"
          )}
        >
          {children}
        </span>
        <span
          aria-hidden={status !== "loading"}
          className={cn(
            "inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-base ease-out motion-reduce:transition-none",
            status === "loading"
              ? "scale-100 opacity-100 blur-0"
              : "pointer-events-none absolute scale-95 opacity-0 blur-[2px]"
          )}
        >
          <Spinner size="sm" />
          {loadingLabel}
        </span>
        <span
          aria-hidden={status !== "success"}
          className={cn(
            "inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-base ease-out motion-reduce:transition-none",
            status === "success"
              ? "scale-100 opacity-100 blur-0"
              : "pointer-events-none absolute scale-95 opacity-0 blur-[2px]"
          )}
        >
          <Check className="size-4" aria-hidden="true" />
          {successLabel}
        </span>
        <span
          aria-hidden={status !== "error"}
          className={cn(
            "inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-base ease-out motion-reduce:transition-none",
            status === "error"
              ? "scale-100 opacity-100 blur-0"
              : "pointer-events-none absolute scale-95 opacity-0 blur-[2px]"
          )}
        >
          <AlertCircle className="size-4" aria-hidden="true" />
          {errorLabel}
        </span>
      </span>
    );

    return (
      <>
        <Button
          ref={setButtonRef}
          type="button"
          disabled={disabled}
          aria-busy={status === "loading" || undefined}
          aria-disabled={status === "loading" || undefined}
          data-status={status}
          onClick={handleClick}
          className={cn("relative", className)}
          {...props}
        >
          {content}
        </Button>
        <span role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </span>
      </>
    );
  }
);
