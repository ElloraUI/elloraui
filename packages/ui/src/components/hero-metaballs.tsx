"use client";

import * as React from "react";

import { HeroShell } from "./hero-shell";
import {
  MetaballsBackground,
  type MetaballsBackgroundProps,
} from "./metaballs-background";

/**
 * HeroMetaballs — a centered hero section built on MetaballsBackground.
 *
 * Flat ink-like bodies drift together and separate behind the message, with
 * the pointer acting as a quiet extra attractor. Copy, links and heading
 * level all come from props, and the background stays tunable via
 * `backgroundProps`.
 */

export interface HeroMetaballsAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroMetaballsTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroMetaballsProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroMetaballsTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroMetaballsAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroMetaballsAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted phrase, eyebrow dot and the pointer
   * body. When set and no `backgroundProps.colors` are supplied, the pointer
   * attractor takes this colour. Accepts any CSS colour. Defaults to a
   * light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying MetaballsBackground. */
  backgroundProps?: Partial<
    Omit<MetaballsBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroMetaballs = React.forwardRef<
  HTMLElement,
  HeroMetaballsProps
>(function HeroMetaballs(
  {
    eyebrow = "New · Hero sections",
    title = {
      lead: "Many bodies.",
      highlight: "One field,",
      trail: "drawn in ink.",
    },
    description = "Six to ten flat bodies drift on independent paths, merging at the edges and pulling toward a fine pointer without ever turning glossy.",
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
    Omit<MetaballsBackgroundProps, "children" | "className">
  > = {
    contentSafe: false,
    ...(accentColor && !backgroundProps?.colors
      ? {
          colors: [
            "var(--background, #ffffff)",
            "var(--foreground, #0a0a0b)",
            accentColor,
          ],
        }
      : {}),
    ...backgroundProps,
  };

  return (
    <HeroShell
      ref={ref}
      background={
        <MetaballsBackground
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
