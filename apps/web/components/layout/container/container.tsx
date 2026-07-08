import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const containerVariants = cva(
  "mx-auto w-full px-6 md:px-8 lg:px-10",
  {
    variants: {
      size: {
        sm: "max-w-4xl",
        md: "max-w-5xl",
        lg: "max-w-6xl",
        xl: "max-w-7xl",
        full: "max-w-screen-2xl",
      },
    },

    defaultVariants: {
      size: "xl",
    },
  }
);

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {}

export function Container({
  className,
  size,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(containerVariants({ size }), className)}
      {...props}
    />
  );
}