import { Container, Section } from "@/components/layout";

import { Reveal } from "../shared";

const principles = [
  {
    title: "Strictly typed",
    description:
      "Types are part of the spec, not an afterthought. If a component installs, it compiles — checked at build time by the registry.",
  },
  {
    title: "Accessible by default",
    description:
      "Keyboard navigation, focus rings, ARIA and reduced-motion support are built into every component, not bolted on later.",
  },
  {
    title: "Nothing hidden",
    description:
      "You read the source you ship. No runtime, no magic, no obfuscation — every pixel and prop is accountable.",
  },
  {
    title: "Designed as a system",
    description:
      "One token layer powers color, radius, spacing and typography. Consistency is the default, not a convenience.",
  },
];

export function Craft() {
  return (
    <Section spacing="lg" className="border-t border-neutral-200">
      <Container size="xl">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
              <span className="h-px w-8 bg-neutral-300" />
              Craft
            </p>

            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-neutral-950 md:text-4xl">
              Built for the{" "}
              <span className="font-serif italic">long term.</span>
            </h2>

            <p className="mt-5 max-w-sm text-base leading-7 text-neutral-600">
              The difference is not in the aesthetics — it is in the decisions
              underneath. Everything here is chosen so the code ages well.
            </p>

            <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Early access
              </p>

              <p className="mt-3 text-sm leading-6 text-neutral-600">
                The entire catalog is free while ElloraUI is in early access.
                The price is decided, and it is zero.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            <div className="grid gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2">
              {principles.map((principle, index) => (
                <Reveal key={principle.title} delay={index * 0.06}>
                  <div className="group flex h-full flex-col bg-white p-7 transition-colors duration-300 hover:bg-neutral-50 sm:p-9">
                    <span className="font-mono text-xs text-neutral-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3 className="mt-6 text-lg font-semibold tracking-tight text-neutral-950">
                      {principle.title}
                    </h3>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-neutral-500">
                      {principle.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <p className="mt-6 font-mono text-xs text-neutral-400">
                ✓ TypeScript strictly enforced · ✓ accessibility audited per
                component · ✓ zero runtime dependencies
              </p>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}