"use client";

import * as React from "react";

import { announce } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

export interface CopyButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children" | "onCopy"> {
  /** Text copied to the clipboard. */
  value: string;
  /** Resting label / tooltip text. */
  label?: string;
  /** Label / tooltip shown after a successful copy. */
  copiedLabel?: string;
  /** `button` shows icon + label, `icon` is compact, `inline-code` shows the value. */
  variant?: "button" | "icon" | "inline-code";
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy selection-based fallback.
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function CopyGlyph({ copied }: { copied: boolean }) {
  return (
    <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "absolute inset-0 size-4 transition-[opacity,transform] duration-base ease-out motion-reduce:transition-none",
          copied ? "scale-75 opacity-0" : "scale-100 opacity-100"
        )}
      >
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "absolute inset-0 size-4 transition-opacity duration-fast",
          copied ? "opacity-100" : "opacity-0"
        )}
      >
        <path
          d="m5 12.5 4.2 4.2L19 7"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={copied ? 0 : 1}
          style={{
            transition: "stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
    </span>
  );
}

/**
 * CopyButton — copies text with a stroke-drawn check, label cross-fade,
 * tooltip and insecure-context clipboard fallback. Resets after 1.6 seconds.
 */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(
    {
      className,
      value,
      label = "Copy",
      copiedLabel = "Copied",
      variant = "button",
      disabled,
      type = "button",
      ...props
    },
    ref
  ) {
    const [copied, setCopied] = React.useState(false);
    const [live, setLive] = React.useState("");
    const timerRef = React.useRef<number | null>(null);

    React.useEffect(
      () => () => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      },
      []
    );

    const handleCopy = async () => {
      if (disabled) return;
      const ok = await copyToClipboard(value);
      if (!ok) {
        setCopied(false);
        setLive("Copy failed");
        announce("Copy failed");
        return;
      }
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setCopied(true);
      setLive(copiedLabel);
      announce(copiedLabel);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        setLive("");
        timerRef.current = null;
      }, 1600);
    };

    const tooltipText = copied ? copiedLabel : label;

    const baseButton = (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-label={tooltipText}
        onClick={handleCopy}
        className={cn(
          "group relative inline-flex select-none items-center justify-center gap-1.5 rounded-lg border border-line bg-surface text-sm font-medium text-foreground transition-[background-color,border-color,color,transform] duration-fast ease-out active:scale-[0.97] motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-50",
          variant === "icon" || variant === "inline-code"
            ? "size-8 rounded-md border-transparent bg-transparent text-muted hover:bg-soft hover:text-foreground"
            : "h-9 px-3",
          variant === "button" && copied && "border-line-strong bg-soft",
          focusRing
        )}
        {...props}
      >
        <CopyGlyph copied={copied} />
        {variant === "button" ? (
          <span className="relative inline-grid overflow-hidden">
            <span
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,transform] duration-base ease-out motion-reduce:transition-none",
                copied ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100"
              )}
            >
              {label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,transform] duration-base ease-out motion-reduce:transition-none",
                copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
              )}
            >
              {copiedLabel}
            </span>
          </span>
        ) : null}
        {variant !== "button" ? (
          <span
            role="tooltip"
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-popover -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-sm transition-[opacity,transform] duration-fast ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none",
              copied && "border-line-strong"
            )}
          >
            {tooltipText}
          </span>
        ) : null}
      </button>
    );

    if (variant === "inline-code") {
      return (
        <div
          className={cn(
            "inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line bg-soft py-0.5 pl-2.5 pr-0.5 font-mono text-xs text-foreground",
            className
          )}
        >
          <code className="truncate">{value}</code>
          <CopyButtonIconOnly
            copied={copied}
            tooltipText={tooltipText}
            disabled={disabled}
            onCopy={handleCopy}
            forwardedRef={ref}
            {...props}
          />
          <span role="status" aria-live="polite" className="sr-only">
            {live}
          </span>
        </div>
      );
    }

    return (
      <>
        {baseButton}
        <span role="status" aria-live="polite" className="sr-only">
          {live}
        </span>
      </>
    );
  }
);

interface CopyButtonIconOnlyProps
  extends Omit<CopyButtonProps, "value" | "variant" | "label" | "copiedLabel"> {
  copied: boolean;
  tooltipText: string;
  onCopy: () => void;
  forwardedRef: React.ForwardedRef<HTMLButtonElement>;
}

function CopyButtonIconOnly({
  copied,
  tooltipText,
  onCopy,
  forwardedRef,
  className,
  disabled,
  ...props
}: CopyButtonIconOnlyProps) {
  return (
    <button
      ref={forwardedRef}
      type="button"
      disabled={disabled}
      aria-label={tooltipText}
      onClick={onCopy}
      className={cn(
        "group relative inline-flex size-7 shrink-0 select-none items-center justify-center rounded-md text-muted transition-colors duration-fast hover:bg-surface hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
        focusRing,
        className
      )}
      {...props}
    >
      <CopyGlyph copied={copied} />
      <span
        role="tooltip"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[calc(100%+6px)] right-0 z-popover whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 font-sans text-[11px] font-medium text-foreground opacity-0 shadow-sm transition-opacity duration-fast group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {tooltipText}
      </span>
    </button>
  );
}
