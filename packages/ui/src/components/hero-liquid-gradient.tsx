"use client";

import * as React from "react";

import { HeroShell } from "./hero-shell";
import {
  LiquidGradientBackground,
  type LiquidGradientBackgroundProps,
} from "./liquid-gradient-background";

/**
 * HeroLiquidGradient — a centered hero section built on LiquidGradientBackground.
 *
 * Slow domain-warped colour folds drift behind a two-line headline, held
 * calm in the center so the copy stays clear. Every piece of copy, the links
 * and the accent come from props; the background can be tuned through
 * `backgroundProps` without replacing the hero layout.
 */

export interface HeroLiquidGradientAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroLiquidGradientTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroLiquidGradientProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted phrase. */
  title?: HeroLiquidGradientTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroLiquidGradientAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroLiquidGradientAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted phrase and eyebrow dot. When set and
   * no `backgroundProps.colors` are supplied, the field takes a tinted third
   * tone from this colour. Accepts any CSS colour. Defaults to a light-dark
   * blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying LiquidGradientBackground. */
  backgroundProps?: Partial<
    Omit<LiquidGradientBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroLiquidGradient = React.forwardRef<
  HTMLElement,
  HeroLiquidGradientProps
>(function HeroLiquidGradient(
  {
    eyebrow = "New · Hero sections",
    title = {
      lead: "Colour that settles.",
      highlight: "Liquid",
      trail: "without noise.",
    },
    description = "Three muted tones drift through slow domain warps, bending softly beneath a fine pointer while the headline stays still and readable.",
    primaryAction = { label: "Get started", href: "#" },
    secondaryAction = null,
    installCommand = null,
    headingLevel = 1,
    compact = false,
    accentColor,
    backgroundProps,
    className,
    children,
    ...props
  },
  ref,
) {
  const backgroundOptions: Partial<
    Omit<LiquidGradientBackgroundProps, "children" | "className">
  > = {
    contentSafe: false,
    ...(accentColor && !backgroundProps?.colors
      ? {
          colors: [
            "var(--background, #ffffff)",
            "color-mix(in srgb, var(--foreground) 10%, var(--background, #ffffff))",
            `color-mix(in srgb, ${accentColor} 55%, var(--background, #ffffff))`,
          ],
        }
      : {}),
    ...backgroundProps,
  };

  return (
    <HeroShell
      ref={ref}
      background={
        <LiquidGradientBackground
          {...backgroundOptions}
          aria-hidden="true"
          className="absolute inset-0"
        />
      }
      eyebrow={eyebrow}
      title={title}
      description={description}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      installCommand={installCommand}
      headingLevel={headingLevel}
      compact={compact}
      accentColor={accentColor}
      className={className}
      {...props}
    >
      {children}
    </HeroShell>
  );
});
