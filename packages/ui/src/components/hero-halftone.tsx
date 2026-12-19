"use client";

import * as React from "react";

import {
  HalftoneBackground,
  type HalftoneBackgroundProps,
} from "./halftone-background";
import { HeroShell } from "./hero-shell";

/**
 * HeroHalftone — a centered hero section built on HalftoneBackground.
 *
 * A rotated dot lattice breathes gently behind the message, swelling near a
 * fine pointer and easing back. The eyebrow, two-line headline, paragraph and
 * calls to action are all supplied through props.
 */

export interface HeroHalftoneAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroHalftoneTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroHalftoneProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroHalftoneTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroHalftoneAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroHalftoneAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted word and eyebrow dot. Accepts any CSS
   * colour. Defaults to a light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying HalftoneBackground. */
  backgroundProps?: Partial<
    Omit<HalftoneBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroHalftone = React.forwardRef<HTMLElement, HeroHalftoneProps>(
  function HeroHalftone(
    {
      eyebrow = "New · Hero sections",
      title = {
        lead: "Dots that breathe.",
        highlight: "Rhythm",
        trail: "in every mark.",
      },
      description = "A rotated halftone lattice pulses through layered waves, growing softly near the pointer while the headline stays still and legible.",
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
      Omit<HalftoneBackgroundProps, "children" | "className">
    > = {
      contentSafe: false,
      ...backgroundProps,
    };

    return (
      <HeroShell
        ref={ref}
        background={
          <HalftoneBackground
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
