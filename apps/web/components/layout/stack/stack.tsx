import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const stackVariants = cva("flex flex-col", {
  variants: {
    gap: {
      xs: "gap-2",

      sm: "gap-4",

      md: "gap-6",

      lg: "gap-8",

      xl: "gap-12",
    },
  },

  defaultVariants: {
    gap: "md",
  },
});

export interface StackProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof stackVariants> {}

export function Stack({
  className,
  gap,
  ...props
}: StackProps) {
  return (
    <div
      className={cn(stackVariants({ gap }), className)}
      {...props}
    />
  );
}