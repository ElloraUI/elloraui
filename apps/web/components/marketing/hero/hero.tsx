"use client";

import { motion } from "framer-motion";

import { Container } from "@/components/layout";
import { RegistryWorkbench } from "@/components/marketing/hero/registry-workbench";
import { Button } from "@/components/ui/button";

import { MOTION } from "@/lib/motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: MOTION.ease },
});

const facts = [
  "v0.1 · early access",
  "TypeScript",
  "Tailwind v4",
  "zero runtime deps",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_-10%,black,transparent)]"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <Container size="xl">
        <div className="relative grid items-center gap-16 py-24 lg:grid-cols-12 lg:gap-12 lg:py-32">
          <div className="lg:col-span-5 xl:col-span-6">
            <motion.div {...fadeUp(0)}>
              <p className="kicker">The copy-and-own React toolkit</p>
            </motion.div>

            <motion.h1
              {...fadeUp(0.06)}
              className="mt-7 text-display-hero font-medium text-foreground"
            >
              Copy.
              <br />
              Own.
              <br />
              <span className="italic">Ship.</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.12)}
              className="mt-8 max-w-md text-lg leading-[1.7] text-muted"
            >
              ElloraUI is a registry of React components, blocks and templates —
              typed, accessible, and delivered straight into your codebase as
              code you own.
            </motion.p>

            <motion.div
              {...fadeUp(0.18)}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Button href="/docs/getting-started/installation" size="lg">
                Install ElloraUI
              </Button>

              <Button href="#components" variant="secondary" size="lg">
                Browse the catalog
              </Button>
            </motion.div>

            <motion.div
              {...fadeUp(0.24)}
              className="mt-12 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-line bg-surface px-6 py-3.5 font-mono text-xs text-faint"
            >
              {facts.map((fact, index) => (
                <span key={fact} className="flex items-center">
                  {index > 0 && (
                    <span className="mr-6 h-1 w-1 rounded-full bg-line-strong" />
                  )}
                  {fact}
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            {...fadeUp(0.1)}
            className="lg:col-span-7 xl:col-span-6"
          >
            <div className="transition-transform duration-500 ease-out lg:rotate-[1.5deg] lg:scale-[1.02] hover:rotate-0 hover:scale-100">
              <RegistryWorkbench />
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}