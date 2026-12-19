"use client";

"use client";

import * as React from "react";

import { ArrowRight } from "lucide-react";

import { cn } from "../lib/cn";

import { Button } from "./button";

/**
 * Shared layout for the composing hero sections. Kept internal so each hero
 * owns its props, defaults and background while the copy, actions and
 * responsive rhythm stay consistent.
 */

export interface HeroShellAction {
  label: React.ReactNode;
  href: string;
}

export interface HeroShellTitle {
  lead: React.ReactNode;
  highlight: React.ReactNode;
  trail?: React.ReactNode;
}

export interface HeroShellProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Rendered background layer, positioned absolutely behind the copy. */
  background: React.ReactNode;
  eyebrow?: React.ReactNode;
  title: HeroShellTitle;
  description?: React.ReactNode;
  primaryAction?: HeroShellAction;
  secondaryAction?: HeroShellAction | null;
  installCommand?: string | null;
  headingLevel?: 1 | 2;
  compact?: boolean;
  accentColor?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_ACCENT = "light-dark(#2563eb, #60a5fa)";

const COPY_SCRIM =
  "radial-gradient(ellipse 60% 55% at 50% 50%, color-mix(in srgb, var(--background) 68%, transparent) 0%, color-mix(in srgb, var(--background) 46%, transparent) 48%, transparent 78%)";

export const HeroShell = React.forwardRef<HTMLElement, HeroShellProps>(
  function HeroShell(
    {
      background,
      eyebrow = "New · Hero sections",
      title,
      description,
      primaryAction = { label: "Get started", href: "#" },
      secondaryAction = null,
      installCommand = null,
      headingLevel = 1,
      compact = false,
      accentColor,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const headingId = React.useId();
    const Heading = headingLevel === 2 ? "h2" : "h1";

    const accentStyle = {
      "--hero-accent": accentColor ?? DEFAULT_ACCENT,
    } as React.CSSProperties;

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
        style={{ ...accentStyle, ...style }}
        {...props}
      >
        {background}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: COPY_SCRIM }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          {eyebrow != null && (
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-xs [&_a]:rounded-sm [&_a]:transition-colors [&_a:hover]:text-foreground [&_a:focus-visible]:outline-none [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-foreground [&_a:focus-visible]:ring-offset-2 [&_a:focus-visible]:ring-offset-background">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: "var(--hero-accent)" }}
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
            <span className="block">{title.lead}</span>
            <span className="block">
              <span style={{ color: "var(--hero-accent)" }}>
                {title.highlight}
              </span>
              {title.trail != null && title.trail !== "" ? (
                <>
                  {" "}
                  <span className="text-foreground">{title.trail}</span>
                </>
              ) : null}
            </span>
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
                <Button
                  asChild
                  variant="secondary"
                  size={compact ? "md" : "lg"}
                >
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
