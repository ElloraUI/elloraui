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
 * ProfileCard — a person card for team directories and portfolios.
 *
 * Avatar, name, designation, optional status dot, description, social links
 * and an optional action. Centered, typography-led, works in grids.
 */

export interface ProfileCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Avatar element (e.g. an `Avatar`). */
  avatar?: React.ReactNode;
  /** Person's name. */
  name: string;
  /** Role or designation shown beneath the name. */
  designation: string;
  /** Short bio. */
  description?: string;
  /** Status shown as a dot + label, e.g. "Available". */
  status?: string;
  /** Social links row (anchor/icon buttons). */
  social?: React.ReactNode;
  /** Optional action (e.g. a `Button`). */
  action?: React.ReactNode;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function ProfileCard({
  children,
  className,
  style,
  avatar,
  name,
  designation,
  description,
  status,
  social,
  action,
  padding = "md",
  ...props
}: ProfileCardProps) {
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
      <div className="text-center">
        {avatar && (
          <div className="mb-3 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-soft">
              {avatar}
            </div>
          </div>
        )}

        <CardTitle className="mb-0.5">{name}</CardTitle>

        <div className="text-sm leading-6 text-muted">{designation}</div>

        {status && (
          <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted">
            <span
              className="inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-muted"
              aria-hidden="true"
            />
            {status}
          </div>
        )}

        {description && (
          <CardDescription className="mx-auto mt-3.5 max-w-xs">
            {description}
          </CardDescription>
        )}

        {social && (
          <div className="mt-5 flex justify-center gap-2">{social}</div>
        )}

        {action && <CardFooter className="mt-6">{action}</CardFooter>}

        {children}
      </div>
    </Card>
  );
}