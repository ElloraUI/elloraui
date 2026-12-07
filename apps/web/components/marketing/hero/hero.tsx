"use client";

import Link from "next/link";

import {
  ArrowRight,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";

import { Container } from "@/components/layout";
import { RegistryWorkbench } from "@/components/marketing/hero/registry-workbench";
import { Button } from "@/components/ui/button";

import { MOTION } from "@/lib/motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.7,
    delay,
    ease: MOTION.ease,
  },
});

const technologies = [
  { name: "React", label: "React" },
  { name: "TS", label: "TypeScript" },
  { name: "Tailwind", label: "Tailwind CSS" },
  { name: "Next.js", label: "Next.js" },
  { name: "Motion", label: "Motion" },
];

export function Hero() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        {/* Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--color-line-strong) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
              maskImage:
                "radial-gradient(ellipse 75% 65% at 50% 35%, black, transparent)",
            }}
          />

          {/* Blue glow */}
          <div className="absolute left-1/2 top-[-180px] h-[550px] w-[850px] -translate-x-1/2 rounded-full bg-blue-500/[0.09] blur-[120px]" />

          {/* Violet glow */}
          <div className="absolute left-[15%] top-[250px] h-[300px] w-[300px] rounded-full bg-violet-500/[0.07] blur-[110px]" />

          {/* Cyan glow */}
          <div className="absolute right-[10%] top-[280px] h-[300px] w-[300px] rounded-full bg-cyan-400/[0.07] blur-[110px]" />
        </div>

        <Container size="xl">
          <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pb-24 pt-24 text-center sm:pt-32 lg:pb-28 lg:pt-36">

            {/* Announcement */}
            <motion.div {...fadeUp(0)}>
              <Link
                href="/docs/getting-started/installation"
                className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-4 py-2 text-xs font-medium text-muted shadow-sm backdrop-blur-md transition-all duration-300 hover:border-blue-500/40 hover:text-foreground"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                  <Sparkles className="h-3 w-3" />
                </span>

                <span>Introducing ElloraUI CLI</span>

                <span className="h-3 w-px bg-line-strong" />

                <span className="text-foreground">
                  Explore now
                </span>

                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Main heading */}
            <motion.h1
              {...fadeUp(0.06)}
              className="mt-10 max-w-4xl text-[clamp(3.5rem,8vw,6.5rem)] font-semibold leading-[0.96] tracking-[-0.065em] text-foreground"
            >
              Build interfaces.
              <br />

              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                  Ship faster.
                </span>

                {/* Subtle underline glow */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-[10%] h-[3px] w-[80%] rounded-full bg-gradient-to-r from-blue-500/0 via-indigo-500/70 to-violet-500/0 blur-[2px]"
                />
              </span>
              <br />

              Own every line.
            </motion.h1>

            {/* Description */}
            <motion.p
              {...fadeUp(0.12)}
              className="mt-8 max-w-2xl text-base leading-8 text-muted sm:text-lg"
            >
              Beautiful, production-ready React components built for modern
              interfaces. Copy, customize, and make them yours.
              <span className="block">
                Your design system. Your code. Your rules.
              </span>
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              {...fadeUp(0.18)}
              className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row"
            >
              <div className="group relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 opacity-30 blur-lg transition-opacity duration-300 group-hover:opacity-60"
                />

                <Button
                  href="/docs/getting-started/installation"
                  size="lg"
                  arrow
                >
                  Get started
                </Button>
              </div>

              <Button
                href="#components"
                variant="secondary"
                size="lg"
                className="group"
              >
                Browse components
                <ArrowUpRight className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Button>
            </motion.div>

            {/* Technology stack */}
            <motion.div
              {...fadeUp(0.24)}
              className="mt-14 flex flex-col items-center gap-5"
            >
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-faint">
                Built for your stack
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {technologies.map((technology) => (
                  <span
                    key={technology.name}
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface/70 px-3 py-2 text-xs font-medium text-muted backdrop-blur-sm transition-all duration-200 hover:border-line-strong hover:text-foreground"
                  >
                    <span className="font-semibold text-foreground">
                      {technology.name}
                    </span>
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Installation command */}
            <motion.div
              {...fadeUp(0.3)}
              className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-faint"
            >
              <span>Get started in seconds</span>

              <code className="rounded-md border border-line bg-surface/80 px-3 py-1.5 font-mono text-[11px] text-muted">
                pnpm dlx @elloraui/cli add button
              </code>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Component showcase */}
      <section
        id="components"
        className="relative overflow-hidden border-t border-line/70"
      >
        <Container size="xl">
          <div className="relative py-20 lg:py-28">

            <motion.div
              {...fadeUp(0)}
              className="mx-auto mb-12 max-w-2xl text-center"
            >
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                The component playground
              </span>

              <h2 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl lg:text-5xl">
                See it. Try it.
                <span className="text-muted"> Make it yours.</span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
                Explore components, preview their behaviour, and grab the
                code. Everything you need to start building.
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.12)}>
              <div className="relative mx-auto max-w-5xl">
                {/* Showcase glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-8 -z-10 rounded-[40px] bg-gradient-to-r from-blue-500/[0.06] via-violet-500/[0.08] to-cyan-500/[0.06] blur-3xl"
                />

                <RegistryWorkbench />
              </div>
            </motion.div>
          </div>
        </Container>
      </section>
    </>
  );
}