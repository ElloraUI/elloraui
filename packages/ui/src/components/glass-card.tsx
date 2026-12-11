import * as React from "react";

import { cn } from "../lib/cn";
import {
  Card,
  CardContent,
  type CardPadding,
} from "./card";

const blurClasses: Record<string, string> = {
  none: "",
  sm: "backdrop-blur-sm",
  md: "backdrop-blur-md",
  lg: "backdrop-blur-lg",
};

/**
 * GlassCard — a translucent, backdrop-blurred surface.
 *
 * Readable in both themes: neutral `--surface` with alpha, a subtle
 * border that adapts to the theme, and elevation only where necessary. No
 * gradients, no neon.
 *
 * `blur` controls the backdrop-blur strength. `highlight` adds a faint top
 * edge and a slightly stronger shadow for cards that should read as a
 * primary surface.
 */

export interface GlassCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: React.ReactNode;
  /** Backdrop-blur strength: `none`, `sm`, `md` (default) or `lg`. */
  blur?: "none" | "sm" | "md" | "lg";
  /** Adds a faint top edge and a slightly stronger shadow. */
  highlight?: boolean;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function GlassCard({
  children,
  className,
  style,
  blur = "md",
  highlight = false,
  padding = "md",
  ...props
}: GlassCardProps) {
  return (
    <Card
      padding={padding}
      className={cn(
        "relative overflow-hidden border border-line bg-surface/60 shadow-xs",
        blurClasses[blur ?? "md"],
        "hover:border-line-strong focus-within:border-line-strong",
        highlight
          ? "border-t border-t-white/20 dark:border-t-white/10 shadow-sm"
          : "",
        className
      )}
      style={style}
      {...props}
    >
      <CardContent className="pt-1">{children}</CardContent>
    </Card>
  );
}
