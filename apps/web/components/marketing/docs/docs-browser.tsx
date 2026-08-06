"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

import { CodePane } from "../shared";
import { useDocsState } from "./docs.constants";

export function DocsBrowser() {
  const {
    active,
    setActiveId,
    query,
    setQuery,
    groups,
    hasQuery,
  } = useDocsState();
  const reduceMotion = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_32px_80px_-40px_rgba(0,0,0,0.22)]">
      <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3">
        <span className="font-mono text-xs text-neutral-400">
          ellora — documentation
        </span>

        <Link
          href="/docs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950"
        >
          Open docs
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid md:grid-cols-[220px_1fr]">
        <aside className="hidden border-r border-neutral-100 bg-neutral-50/60 p-4 md:block">
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
            <Search className="h-3.5 w-3.5 text-neutral-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter docs…"
              aria-label="Filter documentation"
              className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
            />
          </div>

          {groups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                {group.label}
              </p>

              <div className="flex flex-col gap-0.5">
                {group.entries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActiveId(entry.id)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors",
                      entry.id === active.id
                        ? "bg-neutral-950 font-medium text-white"
                        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                    )}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </aside>

        <div className="min-w-0 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: MOTION.duration.fast, ease: MOTION.ease }}
            >
              <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-400">
                <span>{active.kind === "component" ? "component" : "docs"}</span>
                <span>/</span>
                <span className="text-neutral-600">{active.label}</span>
              </div>

              <h3 className="mt-3 text-xl font-semibold tracking-tight text-neutral-950 sm:text-2xl">
                {active.title}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
                {active.blurb}
              </p>

              <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_220px]">
                <CodePane title={active.filename} code={active.code} />

                <div className="flex min-h-[150px] items-center justify-center rounded-2xl border border-neutral-100 bg-neutral-50 p-5">
                  {active.preview()}
                </div>
              </div>

              {active.props.length > 0 && (
                <div className="mt-4 overflow-hidden rounded-xl border border-neutral-100">
                  {active.props.map((prop, index) => (
                    <div
                      key={prop.name}
                      className={cn(
                        "grid grid-cols-[90px_1fr] gap-3 px-4 py-2.5 text-xs sm:grid-cols-[120px_1fr]",
                        index % 2 === 0 && "bg-neutral-50/60"
                      )}
                    >
                      <code className="font-mono text-orange-600">
                        {prop.name}
                      </code>
                      <span className="min-w-0">
                        <span className="font-mono text-neutral-500">
                          {prop.type}
                        </span>
                        <span className="ml-2 hidden text-neutral-400 sm:inline">
                          — {prop.description}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {!hasQuery && (
                <Link
                  href={active.href}
                  className="group mt-5 inline-flex items-center gap-2 text-sm font-medium text-neutral-950"
                >
                  Read the full page
                  <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-600" />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}