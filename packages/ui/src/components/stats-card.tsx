import * as React from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "../lib/cn";
import {
  Card,
  CardDescription,
  type CardPadding,
} from "./card";

export interface StatsCardChange {
  /** Change value, e.g. "+12%" or "-4". */
  value: string;
  /** Optional label shown next to the value. */
  label?: string;
  /** `true` = up, `false` = down, omitted = neutral. */
  positive?: boolean;
}

/**
 * StatsCard — a metric card: label, value, optional change/trend, description
 * and a lightweight chart/visual indicator supplied by the consumer (SVG).
 * No charting dependency.
 */

export interface StatsCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Metric label shown above the value. */
  label: string;
  /** Primary value, rendered large. */
  value: string | number;
  /** Optional change/trend indicator. */
  change?: StatsCardChange;
  /** Supporting description. */
  description?: string;
  /** Lightweight chart/visual indicator, e.g. an inline SVG sparkline. */
  chart?: React.ReactNode;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function StatsCard({
  children,
  className,
  style,
  label,
  value,
  change,
  description,
  chart,
  padding = "md",
  ...props
}: StatsCardProps) {
  let trend: React.ReactNode = null;

  if (change) {
    const up = change.positive === true;
    const down = change.positive === false;

    const icon = up ? (
      <TrendingUp className="size-3.5" aria-hidden="true" />
    ) : down ? (
      <TrendingDown className="size-3.5" aria-hidden="true" />
    ) : (
      <Minus className="size-3.5" aria-hidden="true" />
    );

    trend = (
      <span
        className="flex items-center gap-1 text-xs font-medium"
        style={{
          color: up
            ? "var(--success)"
            : down
              ? "var(--danger)"
              : "var(--muted)",
        }}
      >
        {icon}
        <span>{change.value}</span>

        {change.label && (
          <span className="mx-1 text-muted text-xs">{change.label}</span>
        )}
      </span>
    );
  }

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
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-sm leading-6 text-muted">{label}</span>
          {trend}
        </div>

        <div className="text-2xl font-medium tracking-tight">{value}</div>

        {description && <CardDescription>{description}</CardDescription>}

        {chart && (
          <div className="mt-4 flex h-6 w-full items-end gap-1.5 px-1">
            {chart}
          </div>
        )}

        {children}
      </div>
    </Card>
  );
}