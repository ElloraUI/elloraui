import { ArrowUpRight } from "lucide-react";

import { Container, Section } from "@/components/layout";

import { Reveal } from "../shared";

const layers = [
  {
    index: "01",
    title: "Components",
    description: "Production-ready primitives — buttons, inputs, menus, dialogs.",
  },
  {
    index: "02",
    title: "Blocks",
    description: "Composed patterns that solve real interface problems.",
  },
  {
    index: "03",
    title: "Templates",
    description: "Complete pages, designed and shipped with the system.",
  },
  {
    index: "04",
    title: "Starters",
    description: "Full applications — auth, billing, dashboards, docs.",
  },
  {
    index: "05",
    title: "Registry",
    description: "A versioned catalog that resolves every dependency for you.",
  },
  {
    index: "06",
    title: "CLI",
    description: "One command adds, updates and removes anything in the catalog.",
  },
];

export function Catalog() {
  return (
    <Section spacing="md" className="pt-8 lg:pt-12">
      <Container size="xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
              <span className="h-px w-8 bg-neutral-300" />
              The system
            </p>

            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-neutral-950 md:text-4xl">
              From a single button to a complete product.
            </h2>

            <p className="mt-5 max-w-sm text-base leading-7 text-neutral-600">
              Six layers, one design system. Take only what you need — every
              layer works on its own and composes with the rest.
            </p>
          </Reveal>

          <div className="lg:col-span-8">
            <div className="divide-y divide-neutral-200">
              {layers.map((layer, index) => (
                <Reveal key={layer.title} delay={index * 0.05}>
                  <div className="group flex items-baseline gap-6 py-5 sm:gap-10">
                    <span className="shrink-0 font-mono text-xs text-neutral-400">
                      {layer.index}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-medium tracking-tight text-neutral-950 transition-colors duration-300 group-hover:text-orange-500 sm:text-xl">
                        {layer.title}
                      </h3>

                      <p className="mt-1 hidden max-w-lg text-sm leading-6 text-neutral-500 sm:block">
                        {layer.description}
                      </p>
                    </div>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-600" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}