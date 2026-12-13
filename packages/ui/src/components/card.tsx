import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";

import { Flex } from "../primitives/flex";
import { Heading } from "../primitives/heading";
import { Text } from "../primitives/text";

/**
 * Card — the surfaced group for a distinct unit of content. Compose the
 * header/content/footer slots for structure; stick to `Card` + padding for
 * simple panels.
 *
 * The root owns the surface and the padding scale. Slots deliberately do not
 * add horizontal padding, so full-bleed media and custom layouts can use
 * `padding="none"` without fighting the component.
 */

export type CardPadding = "none" | "sm" | "md" | "lg";

/**
 * Content padding for cards that set `padding="none"` on the surface so media
 * can run full bleed. Kept next to the card variants so the scale cannot drift.
 */
export const cardPaddingClass: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const cardVariants = cva(
  "relative min-w-0 rounded-xl border border-line bg-surface text-foreground shadow-xs",
  {
    variants: {
      variant: {
        static: "",
        interactive: cn(
          "cursor-pointer transition-[border-color,box-shadow] duration-base ease-standard",
          "hover:border-line-strong hover:shadow-md",
          "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
          focusRingInset
        ),
      },
      padding: cardPaddingClass,
    },
    defaultVariants: {
      variant: "static",
      padding: "md",
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  function Card({ className, variant, padding, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(cardVariants({ variant, padding }), className)}
        {...props}
      />
    );
  }
);

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pulls a hairline under the header. */
  bordered?: boolean;
}

export function CardHeader({
  className,
  bordered,
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "mb-4 flex min-w-0 items-start justify-between gap-4",
        bordered && "border-b border-line pb-4",
        className
      )}
      {...props}
    />
  );
}

export interface CardTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function CardTitle({
  className,
  level = 3,
  ...props
}: CardTitleProps) {
  return (
    <Heading
      level={level}
      preset="title-md"
      className={cn("tracking-[-0.01em]", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <Text
      as="p"
      size="sm"
      tone="muted"
      className={cn("mt-1", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("min-w-0", className)} {...props} />;
}

/** @deprecated Use `CardContent` — `CardBody` remains as an alias. */
export const CardBody = CardContent;

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Flex
      gap={3}
      align="center"
      className={cn("mt-5 min-w-0 flex-wrap items-center", className)}
      {...props}
    />
  );
}

export { cardVariants };
