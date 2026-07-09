"use client";

import { Search } from "lucide-react";

export function NavbarSearch() {
  return (
    <button
      className="
      hidden
      h-10
      w-72
      items-center
      justify-between
      rounded-xl
      border
      border-neutral-200
      px-4
      text-sm
      text-neutral-500
      transition
      hover:border-neutral-300
      lg:flex
      "
    >
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4" />

        <span>Search components...</span>
      </div>

      <kbd className="rounded border border-neutral-200 px-2 py-1 text-xs">
        ⌘K
      </kbd>
    </button>
  );
}