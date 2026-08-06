import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";
import { FeatureVisual } from "./feature-visual";
import { FeaturesGrid } from "./features-grid";

const featuredStack = [
  "Organized into focused categories — primitives, patterns, layouts and templates.",
  "Every entry lands directly in your repository, ready to customize.",
  "Strict TypeScript, accessible markup, and Tailwind CSS v4 support built in.",
];

export function Features() {
  return (
    <Section spacing="lg">
      <Container>
        <SectionHeader
          badge="Components"
          title="Everything you need to build modern interfaces."
          description="Carefully crafted React components designed for accessibility, performance and great developer experience. Browse by purpose, copy what you need, and ship with confidence."
        />

        <Reveal delay={0.1} className="mt-16">
          <div className="grid overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 lg:grid-cols-[5fr_7fr]">
            <div className="p-8 sm:p-12 lg:p-14">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-neutral-500">
                The full spectrum
              </p>

              <h3 className="mt-6 text-balance text-2xl font-semibold tracking-[-0.02em] text-neutral-50 sm:text-3xl">
                Organized for shipping, not collecting dust.
              </h3>

              <p className="mt-5 max-w-md leading-7 text-neutral-400">
                Eight focused categories cover the journey from a single button
                to a complete template — always optional, always composable.
              </p>

              <ul className="mt-10 space-y-5">
                {featuredStack.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                    <span className="text-sm leading-6 text-neutral-300">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center border-t border-white/5 bg-neutral-900/40 p-8 sm:px-12 lg:border-l lg:border-t-0">
              <FeatureVisual />
            </div>
          </div>
        </Reveal>

        <FeaturesGrid />
      </Container>
    </Section>
  );
}