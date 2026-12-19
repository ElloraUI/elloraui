"use client";

import * as React from "react";

import { HeroDotField as ElloraHeroDotField } from "@elloraui/ui";

export interface HeroAction {
  label: string;
  href: string;
}

export interface HeroAnnouncement {
  label: string;
  href?: string;
}

export interface HeroDotFieldProps {
  /** Small pill above the headline. Pass `null` to hide it. */
  announcement?: HeroAnnouncement | null;
  /** Headline content. Keep it to two or three lines. */
  title?: React.ReactNode;
  description?: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  /** Optional copyable install command. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Use 2 when the block is embedded inside another page heading. */
  headingLevel?: 1 | 2;
  /** Tighter spacing and type for cards and previews. */
  compact?: boolean;
  className?: string;
}

/**
 * Website block wrapper around the package `HeroDotField` component.
 * The shared implementation lives in `@elloraui/ui`; this file keeps the
 * block's site-specific defaults and link-shaped announcement.
 */
export function HeroDotField({
  announcement = { label: "New · Hero blocks", href: "/blocks" },
  title = (
    <>
      A grid that
      <span className="block text-muted">notices you.</span>
    </>
  ),
  description = "Dots lean toward the pointer, then settle. The background responds; the message stays exactly where it is.",
  primaryAction = { label: "Explore the blocks", href: "/blocks" },
  secondaryAction = { label: "Read the docs", href: "/docs" },
  installCommand = "pnpm dlx @elloraui/cli add hero-dot-field",
  headingLevel = 1,
  compact = false,
  className = "",
}: HeroDotFieldProps = {}) {
  const eyebrow =
    announcement === null
      ? null
      : announcement.href
        ? <a href={announcement.href}>{announcement.label}</a>
        : announcement.label;

  return (
    <ElloraHeroDotField
      eyebrow={eyebrow}
      title={title}
      description={description}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      installCommand={installCommand}
      headingLevel={headingLevel}
      compact={compact}
      className={className}
    />
  );
}
