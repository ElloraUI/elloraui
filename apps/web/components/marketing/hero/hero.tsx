"use client";

import { Accessibility, Braces, Copy, Zap } from "lucide-react";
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

const features = [
  { label: "Copy & Own", icon: Copy },
  { label: "TypeScript first", icon: Braces },
  { label: "Accessible", icon: Accessibility },
  { label: "Zero runtime", icon: Zap },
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
        <div className="relative grid items-center gap-16 py-24 lg:grid-cols-12 lg:gap-14 lg:py-36">
          <div className="lg:col-span-5 xl:col-span-6">
            <motion.div {...fadeUp(0)}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                Copy-and-own registry
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.05)}
              className="mt-8 text-[clamp(3.75rem,8vw,6rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-foreground"
            >
              Write less.
              <br />
              <span className="italic">Ship</span> more.
              <br />
              Own it.
            </motion.h1>

            <motion.p
              {...fadeUp(0.1)}
              className="mt-8 max-w-md text-lg leading-[1.8] text-muted"
            >
              An open registry of production-ready React components — typed,
              accessible, and styled for Tailwind CSS v4. Installed into your
              repo as source you own, with no runtime and no lock-in.
            </motion.p>

            <motion.div
              {...fadeUp(0.15)}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Button href="/docs/getting-started/installation" size="lg" arrow>
                Get started
              </Button>

              <Button href="#components" variant="secondary" size="lg">
                Browse components
              </Button>
            </motion.div>

            <motion.ul
              {...fadeUp(0.2)}
              className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2"
            >
              {features.map((feature) => (
                <li
                  key={feature.label}
                  className="flex items-center gap-2.5 bg-surface px-4 py-3.5 transition-colors duration-200 hover:bg-soft"
                >
                  <feature.icon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted"
                  />
                  <span className="text-sm font-medium text-foreground">
                    {feature.label}
                  </span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              {...fadeUp(0.25)}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              <code className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 font-mono text-[13px] text-muted">
                <span aria-hidden="true" className="text-faint">
                  $
                </span>
                npx ellora add button
              </code>

              <span className="text-sm text-faint">
                React 19 · Tailwind v4 · MIT
              </span>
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