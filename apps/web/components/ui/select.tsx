import * as React from "react";

import { cn } from "@/lib/cn";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "h-11 w-full appearance-none rounded-lg border border-line bg-surface pl-4 pr-10 text-[15px] text-foreground shadow-xs outline-none transition-[border-color,box-shadow]",
        "hover:border-line-strong",
        "focus:border-line-strong focus:ring-2 focus:ring-foreground/10",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}