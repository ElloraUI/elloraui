"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { MOTION } from "@/lib/motion";

interface ShowcaseCardProps {
  children: ReactNode;
  /** `dark` cards stay dark in both themes, like a screenshot of a product. */
  tone?: "light" | "dark";
  /** Grid placement utilities, e.g. "md:col-span-2 lg:row-span-2". */
  className?: string;
  /** Stagger the reveal slightly between neighbouring cards. */
  delay?: number;
}

const TONES = {
  light:
    "border-line bg-surface text-foreground hover:border-line-strong",
  dark: "border-white/10 bg-neutral-950 text-neutral-50 hover:border-white/20",
} as const;

export function ShowcaseCard({
  children,
  tone = "light",
  className = "",
  delay = 0,
}: ShowcaseCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: MOTION.ease }}
      className={`relative flex flex-col overflow-hidden rounded-2xl border transition-colors duration-300 ${TONES[tone]} ${className}`}
    >
      {children}
    </motion.div>
  );
}