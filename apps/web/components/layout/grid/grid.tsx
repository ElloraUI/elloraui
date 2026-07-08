import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const gridVariants = cva("grid", {
  variants: {
    columns: {
      1: "grid-cols-1",

      2: "grid-cols-2",

      3: "grid-cols-3",

      4: "grid-cols-4",
    },

    gap: {
      sm: "gap-4",

      md: "gap-6",

      lg: "gap-8",
    },
  },

  defaultVariants: {
    columns: 1,

    gap: "md",
  },
});

export interface GridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gridVariants> {}

export function Grid({
  className,
  columns,
  gap,
  ...props
}: GridProps) {
  return (
    <div
      className={cn(
        gridVariants({
          columns,
          gap,
        }),
        className
      )}
      {...props}
    />
  );
}