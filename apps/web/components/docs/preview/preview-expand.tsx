"use client";

import { Expand } from "lucide-react";

export function PreviewExpand() {
  return (
    <button
      className="
        rounded-lg
        p-2
        transition-colors
        hover:bg-neutral-200
      "
      aria-label="Expand preview"
    >
      <Expand className="h-4 w-4" />
    </button>
  );
}