"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useMemo, useState } from "react";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

import {
  showcaseCategories,
  showcaseItems,
  type ShowcaseCategory,
} from "./showcase.constants";

type Filter = ShowcaseCategory | "All";

export function ShowcaseGallery() {
  const [filter, setFilter] = useState<Filter>("All");
  const reduceMotion = useReducedMotion();

  const items = useMemo(
    () =>
      filter === "All"
        ? showcaseItems
        : showcaseItems.filter((item) => item.category === filter),
    [filter]
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs text-neutral-400">
          {items.length.toString().padStart(2, "0")} component
          {items.length === 1 ? "" : "s"} · rendered live
        </p>

        <div
          role="tablist"
          aria-label="Filter components by category"
          className="flex flex-wrap gap-1 rounded-xl border border-neutral-200 bg-white p-1"
        >
          {(["All", ...showcaseCategories] as Filter[]).map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={filter === category}
              onClick={() => setFilter(category)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                filter === category
                  ? "bg-neutral-950 text-white"
                  : "text-neutral-500 hover:text-neutral-900"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <motion.ul
        layout
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{
                duration: MOTION.duration.fast,
                ease: MOTION.ease,
              }}
              className="group"
            >
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-[border-color,box-shadow] duration-300 group-hover:border-neutral-300 group-hover:shadow-[0_16px_40px_-24px_rgba(0,0,0,0.18)]">
                <div className="flex h-44 items-center justify-center border-b border-neutral-100 bg-neutral-50 p-6 sm:h-48">
                  {item.render()}
                </div>

                <div className="flex items-center justify-between px-5 py-4">
                  <span className="text-sm font-medium tracking-tight text-neutral-900">
                    {item.title}
                  </span>

                  <span className="font-mono text-xs text-neutral-400">
                    {item.category}
                  </span>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}