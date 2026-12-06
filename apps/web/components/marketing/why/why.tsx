import {
  Accessibility,
  Braces,
  Copy,
  Layers,
  ShieldOff,
  Wind,
} from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { Reveal } from "../shared";

const principles = [
  {
    title: "Source ownership",
    icon: Copy,
    description:
      "Use the package, or run the CLI to write components into your repository as plain files. Read them, change them, delete them — the copy path leaves nothing hidden.",
    href: "/docs/getting-started/installation",
  },
  {
    title: "Accessibility",
    icon: Accessibility,
    description:
      "Semantic HTML, visible focus, keyboard interaction and correct ARIA. Every component is designed to be operated, not just looked at.",
    href: "/docs/components/button",
  },
  {
    title: "Type safety",
    icon: Braces,
    description:
      "Props extend the native element attributes, variants are inferred, and defaults are explicit. Your editor knows the API before you do.",
    href: "/docs/getting-started/introduction",
  },
  {
    title: "Tailwind CSS v4",
    icon: Wind,
    description:
      "Built on a token layer that maps directly to Tailwind utilities. Theme it with CSS variables, not a second configuration system.",
    href: "/docs/guides/theming",
  },
  {
    title: "No lock-in",
    icon: ShieldOff,
    description:
      "No provider, no wrapper runtime, no proprietary API. Components are ordinary React — if you leave, everything you installed still works.",
    href: "/docs/getting-started/cli",
  },
  {
    title: "Composability",
    icon: Layers,
    description:
      "Every piece is designed to sit next to every other piece. Small APIs, predictable states and room to build the next layer yourself.",
    href: "/docs/components/tabs",
  },
];

export function Why() {
  return (
    <Section spacing="lg" id="why" className="scroll-mt-24 border-t border-line">
      <Container size="xl">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
              <span className="h-px w-8 bg-line-strong" />
              Why EloraUI
            </p>

            <h2 className="mt-6 text-balance text-display-md font-medium leading-[1.05] text-foreground">
              The parts you keep are the parts you can{" "}
              <span className="italic">read.</span>
            </h2>

            <p className="mt-5 max-w-sm text-[17px] leading-[1.75] text-muted">
              A component library is a long-term decision. These are the six
              properties we optimize for — in the source, the API and the
              documentation.
            </p>

            <div className="mt-9 rounded-xl border border-line bg-soft p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                Current release
              </p>
              <p className="mt-2 text-sm font-medium text-foreground">
                v0.1.0 · Early access
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">
                Every component in the registry is free while the library is
                in early access.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            <div className="grid border-t border-line sm:grid-cols-2">
              {principles.map((principle, index) => (
                <Reveal key={principle.title} delay={index * 0.04}>
                  <Link
                    href={principle.href}
                    className="group flex h-full flex-col border-b border-line py-7 transition-colors duration-200 hover:bg-soft/60 sm:px-6 sm:odd:border-r sm:odd:pl-0 sm:even:pr-0"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex size-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-200 group-hover:border-line-strong group-hover:text-foreground">
                        <principle.icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] text-faint">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-medium tracking-[-0.01em] text-foreground">
                      {principle.title}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                      {principle.description}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
