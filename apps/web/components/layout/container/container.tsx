import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

/**
 * Site container: the marketing grid is capped at 1200px with 24px side
 * padding. The package primitive stays untouched so consumers of
 * `@elloraui/ui` keep their own contract.
 */
export const containerVariants = cva("mx-auto w-full px-6 md:px-8 lg:px-10", {
  variants: {
    size: {
      sm: "max-w-3xl",
      md: "max-w-5xl",
      lg: "max-w-6xl",
      xl: "max-w-[1200px]",
      full: "max-w-[1440px]",
    },
  },
  defaultVariants: {
    size: "xl",
  },
});

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {}

export function Container({ className, size, ...props }: ContainerProps) {
  return (
    <div className={cn(containerVariants({ size }), className)} {...props} />
  );
}
