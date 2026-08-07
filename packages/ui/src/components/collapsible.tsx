"use client";
import * as React from "react";

import { cn } from "../lib/cn";
import { useControllableState } from "../lib/a11y";

/**
 * Collapsible — a single expandable region. Use Accordion when you have
 * several related sections; Collapsible for one-off details, keyboards and
 * "read more" blocks.
 */

interface CollapsibleContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const CollapsibleCtx = React.createContext<CollapsibleContextValue | null>(
  null
);

function useCollapsible(name: string): CollapsibleContextValue {
  const ctx = React.useContext(CollapsibleCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <Collapsible>.`);
  return ctx;
}

export interface CollapsibleProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Collapsible({
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Collapsible",
  });

  const ctx = React.useMemo<CollapsibleContextValue>(
    () => ({ open: isOpen, setOpen: setIsOpen }),
    [isOpen, setIsOpen]
  );

  return (
    <CollapsibleCtx.Provider value={ctx}>
      <div className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </CollapsibleCtx.Provider>
  );
}

export type CollapsibleTriggerProps =
  React.ButtonHTMLAttributes<HTMLButtonElement>;

export function CollapsibleTrigger({
  className,
  children,
  ...props
}: CollapsibleTriggerProps) {
  const { open, setOpen } = useCollapsible("CollapsibleTrigger");

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={cn(
        "inline-flex select-none items-center gap-2 text-sm font-medium text-foreground",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export type CollapsibleContentProps = React.HTMLAttributes<HTMLDivElement>;

export function CollapsibleContent({
  className,
  children,
  ...props
}: CollapsibleContentProps) {
  const { open } = useCollapsible("CollapsibleContent");

  return (
    <div
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid transition-[grid-template-rows] duration-base ease-standard",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      )}
    >
      <div className="overflow-hidden">
        <div className={cn("mt-2 text-sm leading-6 text-muted", className)} {...props}>
          {children}
        </div>
      </div>
    </div>
  );
}