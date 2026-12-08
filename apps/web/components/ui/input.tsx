import * as React from "react";

import { cn } from "@/lib/cn";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "h-11 w-full rounded-lg border border-line bg-surface px-4 text-[15px] text-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-faint",
        "hover:border-line-strong",
        "focus:border-line-strong focus:ring-2 focus:ring-foreground/10",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}