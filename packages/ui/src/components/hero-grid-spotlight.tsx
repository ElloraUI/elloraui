"use client";

import * as React from "react";

import {
  GridSpotlightBackground,
  type GridSpotlightBackgroundProps,
} from "./grid-spotlight-background";
import { HeroShell } from "./hero-shell";

/**
 * HeroGridSpotlight — a centered hero section built on
 * GridSpotlightBackground.
 *
 * The hairline grid sits behind a pointer-driven spotlight, leaving the
 * headline, paragraph and links crisp in a `relative z-10` layer. All copy
 * and actions come from props.
 */

export interface HeroGridSpotlightAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroGridSpotlightTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroGridSpotlightProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroGridSpotlightTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroGridSpotlightAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroGridSpotlightAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted word, eyebrow dot and spotlight.
   * Accepts any CSS colour. Defaults to a light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying GridSpotlightBackground. */
  backgroundProps?: Partial<
    Omit<GridSpotlightBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroGridSpotlight = React.forwardRef<
  HTMLElement,
  HeroGridSpotlightProps
>(function HeroGridSpotlight(
  {
    eyebrow = "New · Hero sections",
    title = {
      lead: "A grid that listens.",
      highlight: "Focus",
      trail: "finds you.",
    },
    description = "A crisp hairline grid catches a soft spotlight near the pointer, then settles back into the background without touching the copy.",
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
    Omit<GridSpotlightBackgroundProps, "children" | "className">
  > = {
    contentSafe: false,
    spotlightColor: "var(--hero-accent)",
    ...backgroundProps,
  };

  return (
    <HeroShell
      ref={ref}
      background={
        <GridSpotlightBackground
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
