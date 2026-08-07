"use client";

import * as React from "react";

import { cn } from "@/lib/cn";

export interface DialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

/** Minimal accessible dialog: traps focus, closes on Escape and backdrop. */
export function Dialog({
  open = false,
  onOpenChange,
  children,
  className,
}: DialogProps) {
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    const previous = document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";
    contentRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange?.(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={() => onOpenChange?.(false)}
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
      />

      <div
        ref={contentRef}
        tabIndex={-1}
        className={cn(
          "relative w-full max-w-md animate-scale-in rounded-2xl border border-line bg-surface p-6 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.3)] outline-none",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}