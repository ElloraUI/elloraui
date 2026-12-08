"use client";

import * as React from "react";

import { cn } from "@/lib/cn";

export interface TooltipProps {
  label: string;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}

export function Tooltip({
  label,
  children,
  side = "top",
  className,
}: TooltipProps) {
  return (
    <span className="group/tt relative inline-flex">
      {children}

      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground opacity-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] transition-opacity duration-150",
          "group-hover/tt:opacity-100 group-focus-within/tt:opacity-100",
          side === "top" && "bottom-full left-1/2 mb-2 -translate-x-1/2",
          side === "bottom" && "top-full left-1/2 mt-2 -translate-x-1/2",
          side === "left" && "right-full top-1/2 mr-2 -translate-y-1/2",
          side === "right" && "left-full top-1/2 ml-2 -translate-y-1/2",
          className
        )}
      >
        {label}
      </span>
    </span>
  );
}