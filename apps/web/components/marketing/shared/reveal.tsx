"use client";

import { motion, useReducedMotion } from "framer-motion";

import { MOTION } from "@/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  once = true,
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: reduceMotion ? 0 : y,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once,
        margin: "-80px",
      }}
      transition={{
        duration: MOTION.duration.base,
        delay,
        ease: MOTION.ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}