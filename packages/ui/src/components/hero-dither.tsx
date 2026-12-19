"use client";

import * as React from "react";

import { ArrowRight } from "lucide-react";

import { cn } from "../lib/cn";

import { Button } from "./button";
import {
  DitherBackground,
  type DitherBackgroundProps,
} from "./dither-background";

/**
 * HeroDither — a centered hero section built on DitherBackground.
 *
 * The headline is structured as two lines with one highlighted word so the
 * accent stays consistent with the primary action. All copy, links and the
 * accent colour are supplied through props; the background stays behind the
 * content and the text remains selectable and clickable.
 *
 * Unlike the website blocks, this package component uses plain anchors so it
 * works in any React framework. Use `headingLevel={2}` when embedding it in a
 * page that already has an `h1`, and `compact` inside cards or previews.
 */

export interface HeroDitherAction {
  /** Visible label inside the action link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroDitherTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the blue accent on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroDitherProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one blue-highlighted word. */
  title?: HeroDitherTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroDitherAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroDitherAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted word, eyebrow dot and primary action.
   * Accepts any CSS colour. Defaults to a light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying DitherBackground. */
  backgroundProps?: Partial<
    Omit<DitherBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroDither = React.forwardRef<HTMLElement, HeroDitherProps>(
  function HeroDither(
    {
      eyebrow = "New · Hero sections",
      title = {
        lead: "Waves in the background.",
        highlight: "Clarity",
        trail: "in the foreground.",
      },
      description = "Dither waves drift behind the message and soften around the copy, so every word, link and accent stays readable.",
      primaryAction = { label: "Get started", href: "#" },
      secondaryAction = null,
      installCommand = null,
      headingLevel = 1,
      compact = false,
      accentColor,
      backgroundProps,
      className,
      children,
      style,
      ...props
    },
    ref
  ) {
    const headingId = React.useId();
    const Heading = headingLevel === 2 ? "h2" : "h1";

    const accentText = accentColor ?? "light-dark(#2563eb, #60a5fa)";
    const accentStrong = accentColor ?? "#2563eb";
    const accentStyle = {
      "--hero-dither-accent": accentText,
      "--hero-dither-accent-strong": accentStrong,
    } as React.CSSProperties;

    const backgroundOptions = {
      ...backgroundProps,
      ...(accentColor && !backgroundProps?.waveColor
        ? { waveColor: accentColor }
        : {}),
    };

    return (
      <section
        ref={ref}
        aria-labelledby={headingId}
        className={cn(
          "relative isolate flex items-center overflow-hidden border-b border-line bg-background @container",
          compact
            ? "min-h-[26rem] px-5 py-16"
            : "min-h-[42rem] px-5 py-24 sm:px-8 sm:py-28 lg:min-h-[46rem]",
          className
        )}
        style={{ ...accentStyle, ...style }}
        {...props}
      >
        <DitherBackground
          {...backgroundOptions}
          aria-hidden="true"
          className="absolute inset-0"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          {eyebrow != null && (
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-xs [&_a]:rounded-sm [&_a]:transition-colors [&_a:hover]:text-foreground [&_a:focus-visible]:outline-none [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-foreground [&_a:focus-visible]:ring-offset-2 [&_a:focus-visible]:ring-offset-background">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: "var(--hero-dither-accent)",
                }}
              />
              <span className="truncate">{eyebrow}</span>
            </span>
          )}

          <Heading
            id={headingId}
            className={cn(
              "mt-7 text-balance font-semibold leading-[0.98] tracking-[-0.05em] text-foreground",
              compact
                ? "text-[clamp(1.75rem,8cqw,3rem)]"
                : "text-[clamp(2.25rem,7cqw,4.75rem)]"
            )}
          >
            <span className="block">{title.lead}</span>
            <span className="block">
              <span style={{ color: "var(--hero-dither-accent)" }}>
                {title.highlight}
              </span>
              {title.trail != null && title.trail !== "" ? (
                <>
                  {" "}
                  <span className="text-muted">{title.trail}</span>
                </>
              ) : null}
            </span>
          </Heading>

          {description != null && (
            <p
              className={cn(
                "mx-auto mt-6 max-w-xl text-pretty leading-8 text-muted",
                compact ? "text-sm" : "text-[17px]"
              )}
            >
              {description}
            </p>
          )}

          {(primaryAction || secondaryAction) && (
            <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              {primaryAction && (
                <Button
                  asChild
                  size={compact ? "md" : "lg"}
                  className="bg-[var(--hero-dither-accent-strong)] text-white hover:bg-[var(--hero-dither-accent-strong)]"
                >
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
            <div className="mt-8 flex max-w-full items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-1.5 font-mono text-[11px] text-muted">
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
  }
);
