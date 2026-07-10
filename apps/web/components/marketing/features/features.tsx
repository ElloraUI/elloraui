import { Container, Section } from "@/components/layout";

import { FeaturesGrid } from "./features-grid";

export function Features() {
  return (
    <Section className="py-36">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-neutral-500">
            Components
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
            Everything you need to build modern interfaces.
          </h2>

          <p className="mt-6 text-lg leading-8 text-neutral-600">
            Carefully crafted React components designed for
            accessibility, performance and developer experience.
            Copy, customize and ship with confidence.
          </p>
        </div>

        <FeaturesGrid />
      </Container>
    </Section>
  );
}