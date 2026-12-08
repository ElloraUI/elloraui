import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const sectionVariants = cva("", {
  variants: {
    spacing: {
      none: "",

      sm: "py-12 md:py-16",

      md: "py-14 md:py-20",

      lg: "py-[72px] md:py-[120px]",

      xl: "py-24 md:py-40",
    },
  },

  defaultVariants: {
    spacing: "lg",
  },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {}

export function Section({
  className,
  spacing,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(sectionVariants({ spacing }), className)}
      {...props}
    />
  );
}
