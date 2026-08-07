import * as React from "react";

import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

/**
 * Breadcrumb — the path back. Minimal markup (ul/li), screen-reader
 * separators and a collapse-safe horizontal scroll on small screens.
 */

export interface BreadcrumbProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  as?: React.ElementType;
}

export function Breadcrumb({
  className,
  as: Comp = "nav",
  ...props
}: BreadcrumbProps) {
  return (
    <Comp
      aria-label="Breadcrumb"
      className={cn(
        "flex min-w-0 items-center gap-2 overflow-x-auto no-scrollbar",
        className
      )}
      {...props}
    />
  );
}

export function BreadcrumbList({
  className,
  ...props
}: React.OlHTMLAttributes<HTMLOListElement>) {
  return (
    <ol className={cn("flex items-center gap-2", className)} {...props} />
  );
}

export function BreadcrumbItem({
  className,
  ...props
}: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cn("flex min-w-0 items-center gap-2", className)} {...props} />;
}

/** The current page — rendered as text with `aria-current="page"`. */
export function BreadcrumbPage({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-current="page"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
}

export interface BreadcrumbLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Merge styling with your own element (e.g. next/link). */
  asChild?: boolean;
}

export function BreadcrumbLink({
  className,
  asChild,
  children,
  ...props
}: BreadcrumbLinkProps) {
  const classes = cn(
    "inline-flex items-center gap-1.5 text-sm text-muted transition-colors",
    "hover:text-foreground",
    focusRing,
    className
  );

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{ className?: string }>;
    return React.cloneElement(child, { className: cn(classes, child.props.className) });
  }

  return (
    <a className={classes} {...props}>
      {children}
    </a>
  );
}

/** Separator between crumbs. */
export function BreadcrumbSeparator({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center text-faint", className)}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="size-3.5"
        >
          <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** Visually hidden link target for screen-reader "you are here" context. */
export function BreadcrumbEllipsis({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center text-faint", className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <circle cx="12" cy="12" r="1" />
        <circle cx="12" cy="5" r="1" />
        <circle cx="12" cy="19" r="1" />
      </svg>
    </span>
  );
}