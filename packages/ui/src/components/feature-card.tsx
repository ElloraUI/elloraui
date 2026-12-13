import * as React from "react";

import { cn } from "../lib/cn";
import {
  Card,
  CardDescription,
  CardFooter,
  CardTitle,
  type CardPadding,
} from "./card";

/**
 * FeatureCard — a typography-led card for features, capabilities and
 * benefits. Optional visual (icon or illustration), title, description,
 * supporting content and a footer action.
 *
 * Subtle hover lift; no elevation by default so a grid of features stays
 * quiet and scannable.
 */

export interface FeatureCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Icon or visual shown above the title. */
  visual?: React.ReactNode;
  /** Card title. */
  title?: string;
  /** Card description. */
  description?: string;
  /** Supporting content rendered below the description. */
  supporting?: React.ReactNode;
  /** Footer action (e.g. a `Button` or link). */
  action?: React.ReactNode;
  /** Custom content rendered inside the card. */
  children?: React.ReactNode;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function FeatureCard({
  className,
  style,
  visual,
  title,
  description,
  supporting,
  action,
  children,
  padding = "md",
  ...props
}: FeatureCardProps) {
  return (
    <Card
      padding={padding}
      className={cn(
        "transition-[border-color,box-shadow] duration-base ease-standard",
        "hover:border-line-strong hover:shadow-sm focus-within:border-line-strong",
        className
      )}
      style={style}
      {...props}
    >
      {visual && (
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-soft text-muted">
          {visual}
        </div>
      )}
      {title && <CardTitle className="mb-1">{title}</CardTitle>}
      {description && <CardDescription>{description}</CardDescription>}
      {supporting && (
        <div className="mt-4 flex items-center gap-2 text-sm text-muted">
          {supporting}
        </div>
      )}
      {action && <CardFooter className="mt-6">{action}</CardFooter>}

      {children}
    </Card>
  );
}
