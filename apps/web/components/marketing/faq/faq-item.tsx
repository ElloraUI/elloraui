"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

import { cn } from "@/lib/cn";

import type { FAQ } from "./faq.types";

interface FAQItemProps {
  faq: FAQ;
}

export function FAQItem({ faq }: FAQItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-6 py-7 text-left"
      >
        <span
          className={cn(
            "text-lg font-medium tracking-tight transition-colors duration-300",
            open
              ? "text-black"
              : "text-neutral-800 group-hover:text-black"
          )}
        >
          {faq.question}
        </span>

        <Plus
          className={cn(
            "h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-300",
            open && "rotate-45"
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: 0.32,
              ease: [0.32, 0.72, 0, 1],
            }}
            className="overflow-hidden"
          >
            <p className="pb-7 pr-12 leading-7 text-neutral-600">
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}