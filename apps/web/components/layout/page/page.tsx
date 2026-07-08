import * as React from "react";

import { cn } from "@/lib/cn";

export interface PageProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function Page({
  className,
  ...props
}: PageProps) {
  return (
    <main
      className={cn(
        "min-h-screen overflow-x-hidden",
        className
      )}
      {...props}
    />
  );
}