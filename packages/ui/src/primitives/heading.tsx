import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const headingVariants = cva(
  "text-foreground font-medium text-balance",
  {
    variants: {
      preset: {
        "display-hero": "display-hero",
        "display-xl": "display-xl",
        "display-lg": "display-lg",
        "display-md": "display-md",
        "display-sm": "display-sm",
        "heading-xl": "heading-xl",
        "heading-lg": "heading-lg",
        "heading-md": "heading-md",
        "heading-sm": "heading-sm",
        "title-xl": "title-xl",
        "title-lg": "title-lg",
        "title-md": "title-md",
        "title-sm": "title-sm",
      },
    },
    defaultVariants: {
      preset: "heading-md",
    },
  }
);

const headingLevelToDefaultPreset: Record<
  1 | 2 | 3 | 4 | 5 | 6,
  HeadingPreset
> = {
  1: "display-md",
  2: "heading-lg",
  3: "heading-md",
  4: "heading-sm",
  5: "title-md",
  6: "title-sm",
};

type HeadingPreset = NonNullable<
  VariantProps<typeof headingVariants>["preset"]
>;

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  /** HTML heading level — also the default `preset` when none is given. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function Heading({
  level = 2,
  preset,
  className,
  ...props
}: HeadingProps) {
  const Comp = `h${level}` as React.ElementType;

  return (
    <Comp
      className={cn(
        headingVariants({
          preset: preset ?? headingLevelToDefaultPreset[level],
        }),
        className
      )}
      {...props}
    />
  );
}

export { headingVariants };