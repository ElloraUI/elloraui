import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const textVariants = cva("text-foreground", {
  variants: {
    size: {
      xs: "text-[13px] leading-5",
      sm: "text-sm leading-6",
      md: "text-[15px] leading-7",
      lg: "text-[17px] leading-[1.75]",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted",
      faint: "text-faint",
      "on-accent": "text-accent-foreground",
      code: "text-code-foreground",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "md",
    tone: "default",
    weight: "normal",
  },
});

export interface TextProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof textVariants> {
  /** Element to render. Defaults to `span`; use `p` for prose blocks. */
  as?: React.ElementType;
}

export function Text({
  as: Comp = "span",
  className,
  size,
  tone,
  weight,
  align,
  ...props
}: TextProps) {
  return (
    <Comp
      className={cn(textVariants({ size, tone, weight, align }), className)}
      {...props}
    />
  );
}

export { textVariants };