"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Accessibility,
  ArrowUpRight,
  Braces,
  Copy,
  Layers,
  ShieldOff,
  Wind,
} from "lucide-react";

import { Container, Section } from "@/components/layout";

const principles = [
  {
    title: "Source ownership",
    eyebrow: "01 / OWNERSHIP",
    icon: Copy,
    description:
      "Install components directly into your codebase. Read every line, modify the implementation and make it yours. No hidden runtime, no abstraction between you and your source.",
    detail: "Your code. Your repository. Your rules.",
    href: "/docs/getting-started/installation",
  },
  {
    title: "Accessibility",
    eyebrow: "02 / INCLUSION",
    icon: Accessibility,
    description:
      "Semantic markup, visible focus states, keyboard navigation and carefully implemented ARIA attributes. Accessibility is part of the implementation, not an afterthought.",
    detail: "Designed for everyone.",
    href: "/docs/components/button",
  },
  {
    title: "Type safety",
    eyebrow: "03 / PRECISION",
    icon: Braces,
    description:
      "Native HTML attributes, inferred variants and explicit component contracts. Get meaningful autocomplete and catch incorrect usage before it reaches production.",
    detail: "Types that work with you.",
    href: "/docs/getting-started/introduction",
  },
  {
    title: "Tailwind CSS v4",
    eyebrow: "04 / STYLING",
    icon: Wind,
    description:
      "A token-driven styling foundation built around CSS variables and Tailwind CSS v4. Customize colors, spacing and themes without maintaining a separate configuration system.",
    detail: "Your design system, your tokens.",
    href: "/docs/guides/theming",
  },
  {
    title: "No lock-in",
    eyebrow: "05 / INDEPENDENCE",
    icon: ShieldOff,
    description:
      "No proprietary runtime, no mandatory providers and no dependency on a hosted service. Your components remain ordinary React code, even when you stop using ElloraUI.",
    detail: "Nothing holding your code hostage.",
    href: "/docs/getting-started/cli",
  },
  {
    title: "Composability",
    eyebrow: "06 / FLEXIBILITY",
    icon: Layers,
    description:
      "Small APIs, predictable component states and flexible composition. Build interfaces by combining independent pieces instead of fighting a rigid component architecture.",
    detail: "Small pieces. Unlimited possibilities.",
    href: "/docs/components/tabs",
  },
];

export function Why() {
  const reduceMotion = useReducedMotion();

  return (
    <Section
      spacing="lg"
      id="why"
      className="scroll-mt-24 border-t border-line"
    >
      <Container size="xl">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.65fr] lg:gap-24">

          {/* Introduction */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-blue-500" />

              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                The Ellora philosophy
              </span>
            </div>

            {/* Heading */}
            <h2 className="mt-7 max-w-lg text-balance text-display-md font-medium leading-[1.04] tracking-[-0.045em] text-foreground">
              Built to be used.
              <br />
              <span className="text-muted">Designed to be owned.</span>
            </h2>

            {/* Description */}
            <p className="mt-6 max-w-md text-[15px] leading-[1.85] text-muted sm:text-base">
              Your UI shouldn&apos;t depend on abstractions you cannot control.
              ElloraUI gives you carefully crafted components with the freedom
              to understand, customize and own every line of code.
            </p>

            {/* Release information */}
            <div className="mt-10 border-l-2 border-blue-500 pl-5">
              <div className="flex items-center gap-2">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-500 opacity-40" />
                  <span className="relative inline-flex size-2 rounded-full bg-blue-500" />
                </span>

                <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-muted">
                  Current release
                </span>
              </div>

              <p className="mt-2 text-lg font-medium tracking-tight text-foreground">
                v0.1.0 <span className="text-muted">/ Early access</span>
              </p>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                Explore the registry, install components and start building.
                Everything is free during early access.
              </p>
            </div>

            {/* Bottom detail */}
            <div className="mt-12 flex items-center gap-3 border-t border-line pt-5">
              <div className="flex -space-x-1.5">
                <span className="flex size-7 items-center justify-center border border-line bg-surface text-[10px] font-semibold text-foreground">
                  TS
                </span>
                <span className="flex size-7 items-center justify-center border border-line bg-surface text-[10px] font-semibold text-foreground">
                  R
                </span>
                <span className="flex size-7 items-center justify-center border border-line bg-surface text-[10px] font-semibold text-foreground">
                  TW
                </span>
              </div>

              <span className="text-xs text-muted">
                Built for the modern React ecosystem.
              </span>
            </div>
          </motion.div>

          {/* Principles */}
          <div className="min-w-0">

            {/* Section heading */}
            <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.17em] text-muted">
                What we stand for
              </span>

              <span className="font-mono text-[11px] text-faint">
                06 PRINCIPLES
              </span>
            </div>

            {/* Feature list */}
            <div className="divide-y divide-line">
              {principles.map((principle, index) => {
                const Icon = principle.icon;

                return (
                  <motion.div
                    key={principle.title}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, x: 20 }
                    }
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.55,
                      delay: reduceMotion ? 0 : index * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={principle.href}
                      className="group relative block overflow-hidden py-6 outline-none transition-colors duration-300 hover:bg-blue-500/[0.025] focus-visible:bg-blue-500/[0.04] sm:py-7 sm:pl-5 sm:pr-4"
                    >
                      {/* Animated left indicator */}
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2px] origin-top bg-blue-500"
                        initial={{ scaleY: 0 }}
                        whileHover={{ scaleY: 1 }}
                        transition={{ duration: 0.3 }}
                      />

                      <div className="flex items-start gap-4 sm:gap-6">

                        {/* Icon */}
                        <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface text-muted transition-all duration-300 group-hover:border-blue-500/30 group-hover:bg-blue-500/[0.07] group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          <Icon
                            className="size-[17px] transition-transform duration-300 group-hover:scale-110"
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1">

                          {/* Eyebrow */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-mono text-[9px] tracking-[0.12em] text-faint">
                              {principle.eyebrow}
                            </span>

                            <span className="h-px w-5 bg-line-strong transition-all duration-300 group-hover:w-9 group-hover:bg-blue-500/60" />
                          </div>

                          {/* Title */}
                          <h3 className="mt-2 text-[17px] font-medium tracking-[-0.025em] text-foreground transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 sm:text-lg">
                            {principle.title}
                          </h3>

                          {/* Description */}
                          <p className="mt-2 max-w-2xl text-[13px] leading-[1.8] text-muted sm:text-sm">
                            {principle.description}
                          </p>

                          {/* Detail */}
                          <p className="mt-3 text-[11px] font-medium tracking-wide text-faint transition-colors duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {principle.detail}
                          </p>
                        </div>

                        {/* Number and arrow */}
                        <div className="flex shrink-0 flex-col items-end justify-between self-stretch">
                          <span className="font-mono text-[10px] text-faint">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <ArrowUpRight
                            className="mt-5 size-4 text-faint transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-500"
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom note */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <span className="text-[11px] text-faint">
                Thoughtful by design. Flexible by default.
              </span>

              <Link
                href="/docs/getting-started/introduction"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                Explore the documentation

                <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}