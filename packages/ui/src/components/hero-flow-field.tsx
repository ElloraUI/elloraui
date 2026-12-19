"use client";

import * as React from "react";

import {
  FlowFieldBackground,
  type FlowFieldBackgroundProps,
} from "./flow-field-background";
import { HeroShell } from "./hero-shell";

/**
 * HeroFlowField — a centered hero section built on FlowFieldBackground.
 *
 * Thousands of thin particles trace a calm curl field behind the headline,
 * with pointer influence contained to the decorative layer. Every line of
 * copy, the highlighted word and the calls to action come from props.
 */

export interface HeroFlowFieldAction {
  /** Visible label inside the link. */
  label: React.ReactNode;
  /** Destination URL. */
  href: string;
}

export interface HeroFlowFieldTitle {
  /** Opening line of the headline. */
  lead: React.ReactNode;
  /** Word or phrase highlighted in the accent colour on line two. */
  highlight: React.ReactNode;
  /** Muted remainder of line two. Pass `null` to end on the highlight. */
  trail?: React.ReactNode;
}

export interface HeroFlowFieldProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Small pill above the headline. Pass `null` to hide it. */
  eyebrow?: React.ReactNode;
  /** Two-line headline content with one highlighted word. */
  title?: HeroFlowFieldTitle;
  /** Supporting paragraph below the headline. */
  description?: React.ReactNode;
  /** Primary call-to-action link. */
  primaryAction?: HeroFlowFieldAction;
  /** Secondary link beside the primary CTA. Pass `null` to hide it. */
  secondaryAction?: HeroFlowFieldAction | null;
  /** Optional install command chip below the actions. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Heading level for the hero headline. */
  headingLevel?: 1 | 2;
  /** Compact spacing and type for cards, galleries and previews. */
  compact?: boolean;
  /**
   * Accent colour for the highlighted word, eyebrow dot and particle strokes.
   * Accepts any CSS colour. Defaults to a light-dark blue pair.
   */
  accentColor?: string;
  /** Props forwarded to the underlying FlowFieldBackground. */
  backgroundProps?: Partial<
    Omit<FlowFieldBackgroundProps, "children" | "className">
  >;
  /** Additional classes merged onto the root section. */
  className?: string;
  /** Optional content rendered below the hero actions. */
  children?: React.ReactNode;
}

export const HeroFlowField = React.forwardRef<
  HTMLElement,
  HeroFlowFieldProps
>(function HeroFlowField(
  {
    eyebrow = "New · Hero sections",
    title = {
      lead: "A field in motion.",
      highlight: "Direction",
      trail: "without noise.",
    },
    description = "Thin particles follow a slow curl field, drifting behind the headline while a fine pointer bends the flow near the cursor.",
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
    Omit<FlowFieldBackgroundProps, "children" | "className">
  > = {
    contentSafe: false,
    ...(accentColor && !backgroundProps?.color ? { color: accentColor } : {}),
    ...backgroundProps,
  };

  return (
    <HeroShell
      ref={ref}
      background={
        <FlowFieldBackground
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
