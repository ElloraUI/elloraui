"use client";

import * as React from "react";

import { HeroShell } from "./hero-shell";
import {
  RippleBackground,
  type RippleBackgroundProps,
} from "./ripple-background";

/**
 * HeroRipple — a centered hero section built on RippleBackground.
 *
 * A quiet line or dot lattice holds its shape until a pointer move or press
 * sends a decaying wave through it. The wave displaces the pattern instead
 * of drawing water rings. Every line of copy, the links and the accent come
 * from props.
 */

export interface HeroRippleAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroRippleTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroRippleProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroRippleTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroRippleAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroRippleAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted word, eyebrow dot and displaced
   * pattern ink. When set and no `backgroundProps.color` is supplied, the
   * pattern takes this colour. Accepts any CSS colour. Defaults to a
   * light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying RippleBackground. */
  backgroundProps?: Partial<
    Omit<RippleBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroRipple = React.forwardRef<HTMLElement, HeroRippleProps>(
  function HeroRipple(
    {
      eyebrow = "New · Hero sections",
      title = {
        lead: "A quiet grid,",
        highlight: "bent",
        trail: "by gesture.",
      },
      description = "Hairline rules hold their spacing until a pointer or press sends a decaying wave through them, then settle back exactly where they began.",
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
      Omit<RippleBackgroundProps, "children" | "className">
    > = {
      contentSafe: false,
      ...(accentColor && !backgroundProps?.color
        ? { color: accentColor }
        : {}),
      ...backgroundProps,
    };

    return (
      <HeroShell
        ref={ref}
        background={
          <RippleBackground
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
  },
);
