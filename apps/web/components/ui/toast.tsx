"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/cn";

export type ToastVariant = "info" | "success" | "error";

export interface ToastProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  variant?: ToastVariant;
  className?: string;
}

const icons = {
  info: Info,
  success: CheckCircle2,
  error: XCircle,
};

export function Toast({
  open = false,
  onOpenChange,
  title,
  description,
  variant = "info",
  className,
}: ToastProps) {
  const Icon = icons[variant];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
          className={cn(
            "flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]",
            className
          )}
        >
          <Icon
            className={cn(
              "mt-0.5 h-[18px] w-[18px] shrink-0",
              variant === "success" && "text-success",
              variant === "error" && "text-success",
              variant === "info" && "text-muted"
            )}
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">{title}</p>
            {description && (
              <p className="mt-0.5 text-[13px] leading-5 text-muted">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => onOpenChange?.(false)}
            className="shrink-0 rounded-md p-1 text-faint transition-colors hover:bg-soft hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}