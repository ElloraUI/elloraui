"use client";

import { Copy } from "lucide-react";

export function PreviewCopy() {
  return (
    <button
      className="
        rounded-lg
        p-2
        transition-colors
        hover:bg-neutral-200
      "
      aria-label="Copy code"
    >
      <Copy className="h-4 w-4" />
    </button>
  );
}