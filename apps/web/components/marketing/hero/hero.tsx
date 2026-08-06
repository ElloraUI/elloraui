import { Container, Section } from "@/components/layout";

import { Button, Reveal } from "../shared";
import { ComponentLab } from "./component-lab";

export function Hero() {
  return (
    <Section
      spacing="lg"
      className="overflow-hidden pb-24 pt-16 sm:pb-28 lg:pb-36"
    >
      <Container size="xl">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                The copy-and-own React toolkit
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-7 text-balance font-semibold leading-[1.02] tracking-[-0.04em] text-neutral-950 [font-size:clamp(2.75rem,6vw,4.5rem)]">
                Copy. Own.{" "}
                <span className="font-serif italic text-orange-500">
                  Ship.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-600">
                ElloraUI is a curated kit of React components, blocks and
                templates — typed, accessible and built on Tailwind CSS v4.
                Every piece installs directly into your codebase, where it
                becomes yours.
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button
                  href="/docs/getting-started/installation"
                  size="lg"
                  arrow
                >
                  Start building
                </Button>

                <Button href="/#components" variant="secondary" size="lg">
                  Browse components
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <p className="mt-10 flex items-center gap-2.5 font-mono text-[13px] text-neutral-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>

                pnpm dlx ellora add button — free during early access
              </p>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={0.2} className="lg:-mr-10 xl:-mr-16">
              <ComponentLab />
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}