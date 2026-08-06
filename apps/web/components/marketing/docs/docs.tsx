import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { Reveal } from "../shared";
import { DocsBrowser } from "./docs-browser";

const points = [
  {
    title: "Search that knows the API",
    description: "Find components, props and guides — not just page titles.",
  },
  {
    title: "Live previews on every page",
    description: "Every component renders beside its code. What you read is what you ship.",
  },
  {
    title: "Copy-perfect snippets",
    description: "Examples are tested against the registry. They install clean.",
  },
  {
    title: "Versioned and exact",
    description: "Docs pin to the version of the component you are actually using.",
  },
];

export function Docs() {
  return (
    <Section spacing="lg" id="docs" className="scroll-mt-24">
      <Container size="xl">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="order-2 lg:order-1 lg:col-span-5">
            <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
              <span className="h-px w-8 bg-neutral-300" />
              Documentation
            </p>

            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-neutral-950 md:text-4xl">
              Documentation that feels{" "}
              <span className="font-serif italic">built in.</span>
            </h2>

            <p className="mt-5 max-w-md text-base leading-7 text-neutral-600">
              The docs are part of the product — searchable, typed, and full of
              live examples. A reference you can read like a conversation.
            </p>

            <ul className="mt-8 space-y-4">
              {points.map((point) => (
                <li key={point.title} className="flex items-start gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-orange-500" />
                  <div>
                    <span className="block text-sm font-semibold tracking-tight text-neutral-950">
                      {point.title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-neutral-500">
                      {point.description}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-9">
              <Link
                href="/docs"
                className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-950"
              >
                Explore the documentation
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="order-1 lg:order-2 lg:col-span-7">
            <DocsBrowser />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}