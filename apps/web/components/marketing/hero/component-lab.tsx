"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

import { highlight } from "../shared/syntax";
import { labModes } from "./component-lab.constants";

export function ComponentLab() {
  const [modeId, setModeId] = useState<(typeof labModes)[number]["id"]>("switch");
  const reduceMotion = useReducedMotion();

  const mode = labModes.find((item) => item.id === modeId) ?? labModes[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_32px_80px_-32px_rgba(0,0,0,0.18)]">
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-100 px-3 py-2.5">
        {labModes.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setModeId(item.id)}
            className={cn(
              "whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-xs transition-colors",
              item.id === modeId
                ? "bg-neutral-950 text-white"
                : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            {item.filename.replace("components/", "")}
          </button>
        ))}
      </div>

      <div className="relative flex h-48 items-center justify-center bg-neutral-50 p-8 sm:h-52">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{
              duration: MOTION.duration.fast,
              ease: MOTION.ease,
            }}
            className="flex w-full items-center justify-center"
          >
            {mode.render()}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="border-t border-neutral-200 bg-neutral-950">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <span className="font-mono text-xs text-neutral-400">
            {mode.filename}
          </span>
        </div>

        <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-zinc-200">
          <code>{highlight(mode.code)}</code>
        </pre>
      </div>
    </div>
  );
}