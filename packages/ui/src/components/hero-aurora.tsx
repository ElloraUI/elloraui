"use client";

import * as React from "react";

import {
  AuroraBackground,
  type AuroraBackgroundProps,
} from "./aurora-background";
import { HeroShell } from "./hero-shell";

/**
 * HeroAurora — a centered hero section built on AuroraBackground.
 *
 * The eyebrow, two-line headline with one highlighted word, supporting
 * paragraph, call-to-action links and optional install chip all come from
 * props. The background drifts behind the copy with its own edge fade, while
 * the content stays selectable and clickable in a `relative z-10` layer.
 */

export interface HeroAuroraAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroAuroraTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroAuroraProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroAuroraTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroAuroraAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroAuroraAction | null;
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
  /** Props forwarded to the underlying AuroraBackground. */
  backgroundProps?: Partial<
    Omit<AuroraBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroAurora = React.forwardRef<HTMLElement, HeroAuroraProps>(
  function HeroAurora(
    {
      eyebrow = "New · Hero sections",
      title = {
        lead: "Light that drifts.",
        highlight: "Clarity",
        trail: "that stays.",
      },
      description = "Slow aurora light moves behind the message and eases around the copy, so every word stays readable in either theme.",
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
      Omit<AuroraBackgroundProps, "children" | "className">
    > = {
      contentSafe: false,
      ...backgroundProps,
    };

    return (
      <HeroShell
        ref={ref}
        background={
          <AuroraBackground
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
