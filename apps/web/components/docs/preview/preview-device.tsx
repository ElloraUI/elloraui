"use client";

import {
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";

export function PreviewDevice() {
  return (
    <div className="flex items-center rounded-lg border border-neutral-200 bg-white p-1">
      <button className="rounded-md p-2 hover:bg-neutral-100">
        <Monitor className="h-4 w-4" />
      </button>

      <button className="rounded-md p-2 hover:bg-neutral-100">
        <Tablet className="h-4 w-4" />
      </button>

      <button className="rounded-md p-2 hover:bg-neutral-100">
        <Smartphone className="h-4 w-4" />
      </button>
    </div>
  );
}