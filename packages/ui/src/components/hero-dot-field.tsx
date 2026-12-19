"use client";

import * as React from "react";

import { ArrowRight } from "lucide-react";

import { cn } from "../lib/cn";

import { Button } from "./button";
import {
  DotFieldBackground,
  type DotFieldBackgroundProps,
} from "./dot-field-background";

/**
 * HeroDotField — a centered hero section built on DotFieldBackground.
 *
 * All copy is supplied through props: the eyebrow label, the two-line
 * headline, the supporting paragraph and the primary call to action. The
 * interactive dot field sits behind the content with an edge mask, while the
 * content stays selectable and clickable in a `relative z-10` layer.
 *
 * Unlike the website blocks, this package component uses plain anchors so it
 * works in any React framework. Use `headingLevel={2}` when embedding it in a
 * page that already has an `h1`, and `compact` inside cards or previews.
 */

export interface HeroDotFieldAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroDotFieldProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Headline content. Compose two lines with a block span or line break. */
  title?: React.ReactNode;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroDotFieldAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroDotFieldAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /** Props forwarded to the underlying DotFieldBackground. */
  backgroundProps?: Partial<
    Omit<DotFieldBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroDotField = React.forwardRef<HTMLElement, HeroDotFieldProps>(
  function HeroDotField(
    {
      eyebrow = "New · Hero sections",
      title = (
        <>
          A field that
          <span className="block text-foreground">notices you.</span>
        </>
      ),
      description = "Dots lean toward the pointer, swirl briefly and settle back. The background responds; the message stays still.",
      primaryAction = { label: "Get started", href: "#" },
      secondaryAction = null,
      installCommand = null,
      headingLevel = 1,
      compact = false,
      backgroundProps,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const headingId = React.useId();
    const Heading = headingLevel === 2 ? "h2" : "h1";

    return (
      <section
        ref={ref}
        aria-labelledby={headingId}
        className={cn(
          "relative isolate flex items-center overflow-hidden border-b border-line bg-background @container",
          compact
            ? "min-h-[20rem] px-4 py-6 sm:px-5 sm:py-14"
            : "min-h-[36rem] px-5 py-16 sm:min-h-[42rem] sm:px-8 sm:py-24 lg:min-h-[46rem]",
          className,
        )}
        {...props}
      >
        <DotFieldBackground
          aria-hidden="true"
          className="absolute inset-0"
          {...backgroundProps}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 50% 50%, color-mix(in srgb, var(--background) 68%, transparent) 0%, color-mix(in srgb, var(--background) 46%, transparent) 48%, transparent 78%)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          {eyebrow != null && (
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-xs [&_a]:rounded-sm [&_a]:transition-colors [&_a:hover]:text-foreground [&_a:focus-visible]:outline-none [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-foreground [&_a:focus-visible]:ring-offset-2 [&_a:focus-visible]:ring-offset-background">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-foreground/70"
              />
              <span className="truncate">{eyebrow}</span>
            </span>
          )}

          <Heading
            id={headingId}
            className={cn(
              "mt-4 text-balance font-semibold leading-[1.03] tracking-[-0.05em] text-foreground sm:mt-7",
              compact
                ? "text-[clamp(1.5rem,7.5cqw,3rem)]"
                : "text-[clamp(2.25rem,7cqw,4.75rem)] sm:leading-[0.98]",
            )}
          >
            {title}
          </Heading>

          {description != null && (
            <p
              className={cn(
                "mx-auto max-w-xl text-pretty text-foreground",
                compact
                  ? "mt-3 text-sm leading-6 sm:mt-5 sm:leading-7"
                  : "mt-4 text-[15px] leading-7 sm:mt-6 sm:text-[17px] sm:leading-8",
              )}
            >
              {description}
            </p>
          )}

          {(primaryAction || secondaryAction) && (
            <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2 sm:mt-7 sm:gap-3">
              {primaryAction && (
                <Button asChild size={compact ? "md" : "lg"}>
                  <a href={primaryAction.href}>
                    {primaryAction.label}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </a>
                </Button>
              )}

              {secondaryAction && (
                <Button asChild variant="secondary" size={compact ? "md" : "lg"}>
                  <a href={secondaryAction.href}>{secondaryAction.label}</a>
                </Button>
              )}
            </div>
          )}

          {installCommand && (
            <div
              className={cn(
                "max-w-full items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-1.5 font-mono text-[11px] text-muted",
                compact
                  ? "mt-4 hidden @sm:flex"
                  : "mt-6 flex",
              )}
            >
              <span aria-hidden="true" className="text-faint">
                $
              </span>
              <code className="truncate">{installCommand}</code>
            </div>
          )}

          {children}
        </div>
      </section>
    );
  },
);
