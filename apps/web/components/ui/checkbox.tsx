"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/cn";

export interface CheckboxProps {
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function Checkbox({
  checked = false,
  indeterminate = false,
  onCheckedChange,
  disabled,
  className,
  ...ariaProps
}: CheckboxProps) {
  const isActive = checked || indeterminate;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "inline-flex h-5 w-5 shrink-0 select-none items-center justify-center rounded-md border transition-colors duration-150",
        "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        isActive
          ? "border-accent bg-accent text-accent-foreground"
          : "border-line-strong bg-surface",
        className
      )}
      {...ariaProps}
    >
      {indeterminate && !checked ? (
        <span className="h-0.5 w-2.5 rounded-full bg-current" />
      ) : (
        <Check
          className={cn(
            "h-3 w-3 transition-transform duration-150",
            checked ? "scale-100" : "scale-0"
          )}
          strokeWidth={3}
        />
      )}
    </button>
  );
}