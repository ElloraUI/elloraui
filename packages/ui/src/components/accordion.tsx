"use client";
import * as React from "react";

import { useLabelId, useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";

/**
 * Accordion — vertically stacked expanding sections.
 *
 * - `type="single"` (default): one open at a time; `collapsible` lets you
 *   close everything.
 * - Controlled via `value`/`onValueChange` or uncontrolled `defaultValue`.
 * - Height animates with CSS grid rows, so `prefers-reduced-motion` wins for
 *   free — no JS measurement.
 */

export type AccordionType = "single" | "multiple";

interface AccordionContextValue {
  type: AccordionType;
  values: string[];
  toggle: (value: string) => void;
  baseId: string;
}

const AccordionCtx = React.createContext<AccordionContextValue | null>(null);

function useAccordion(name: string): AccordionContextValue {
  const ctx = React.useContext(AccordionCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <Accordion>.`);
  return ctx;
}

export interface AccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "value" | "onChange"> {
  type?: AccordionType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  /** Allow closing the last open item (single type). */
  collapsible?: boolean;
}

export function Accordion({
  className,
  type = "single",
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
  children,
  ...props
}: AccordionProps) {
  const baseId = useLabelId();

  const isControlled = value !== undefined;
  const toArray = (input: string | string[] | undefined): string[] =>
    input == null ? [] : Array.isArray(input) ? input : [input];

  const emit = React.useCallback(
    (next: string[]) => {
      onValueChange?.(type === "single" ? (next[0] ?? "") : next);
    },
    [onValueChange, type]
  );

  const [values, setValues] = useControllableState<string[]>({
    value: isControlled ? toArray(value) : undefined,
    defaultValue: toArray(defaultValue),
    onChange: emit,
    name: "Accordion",
  });

  const toggle = React.useCallback(
    (itemValue: string) => {
      setValues((current) => {
        if (type === "single") {
          if (current[0] === itemValue) {
            return collapsible ? [] : current;
          }
          return [itemValue];
        }
        return current.includes(itemValue)
          ? current.filter((v) => v !== itemValue)
          : [...current, itemValue];
      });
    },
    [type, collapsible, setValues]
  );

  const ctx = React.useMemo<AccordionContextValue>(
    () => ({ type, values, toggle, baseId }),
    [type, values, toggle, baseId]
  );

  return (
    <AccordionCtx.Provider value={ctx}>
      <div
        className={cn("w-full divide-y divide-line rounded-xl border border-line bg-surface", className)}
        {...props}
      >
        {children}
      </div>
    </AccordionCtx.Provider>
  );
}

export interface AccordionItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Identifies this item; returned by `onValueChange`. */
  value: string;
}

export function AccordionItem({
  className,
  value,
  children,
  ...props
}: AccordionItemProps) {
  const { type, values, baseId } = useAccordion("AccordionItem");
  const isOpen =
    type === "single" ? values[0] === value : values.includes(value);

  return (
    <div
      data-state={isOpen ? "open" : "closed"}
      className={cn("first:pt-0 last:pb-0", className)}
      {...props}
    >
      <AccordionItemCtx.Provider
        value={{ isOpen, value, idBase: `${baseId}-${value}` }}
      >
        {children}
      </AccordionItemCtx.Provider>
    </div>
  );
}

interface AccordionItemContextValue {
  isOpen: boolean;
  value: string;
  idBase: string;
}

const AccordionItemCtx = React.createContext<AccordionItemContextValue | null>(
  null
);

function useAccordionItem(name: string): AccordionItemContextValue {
  const ctx = React.useContext(AccordionItemCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <AccordionItem>.`);
  return ctx;
}

export type AccordionTriggerProps =
  React.ButtonHTMLAttributes<HTMLButtonElement>;

export function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionTriggerProps) {
  const { toggle } = useAccordion("AccordionTrigger");
  const { isOpen, value, idBase } = useAccordionItem("AccordionTrigger");

  return (
    <h3 className="flex">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${idBase}-panel`}
        id={`${idBase}-trigger`}
        data-state={isOpen ? "open" : "closed"}
        onClick={() => toggle(value)}
        className={cn(
          "flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-medium text-foreground",
          "transition-colors hover:text-mutedHover",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-foreground",
          className
        )}
        {...props}
      >
        <span className="flex items-center gap-3">{children}</span>
        <ChevronDown isOpen={isOpen} />
      </button>
    </h3>
  );
}

function ChevronDown({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn(
        "size-4 shrink-0 text-faint transition-transform duration-base",
        isOpen && "rotate-180"
      )}
    >
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type AccordionContentProps = React.HTMLAttributes<HTMLDivElement>;

export function AccordionContent({
  className,
  children,
  ...props
}: AccordionContentProps) {
  const { isOpen, idBase } = useAccordionItem("AccordionContent");

  return (
    <div
      id={`${idBase}-panel`}
      role="region"
      aria-labelledby={`${idBase}-trigger`}
      data-state={isOpen ? "open" : "closed"}
      inert={isOpen ? undefined : true}
      className={cn(
        "grid transition-[grid-template-rows] duration-base ease-standard",
        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      )}
    >
      <div className="overflow-hidden">
        <div className={cn("px-4 pb-4 pt-1 text-sm leading-6 text-muted", className)} {...props}>
          {children}
        </div>
      </div>
    </div>
  );
}