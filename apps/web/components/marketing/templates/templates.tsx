import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { cn } from "@/lib/cn";

import { Reveal, SectionHeader } from "../shared";
import { MockAnalytics } from "./mock-analytics";
import { MockBoard } from "./mock-board";

interface TemplateFeatureProps {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  command: string;
  href: string;
  mock: React.ReactNode;
  reversed?: boolean;
}

function TemplateFeature({
  eyebrow,
  title,
  description,
  bullets,
  command,
  href,
  mock,
  reversed,
}: TemplateFeatureProps) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      <Reveal
        className={cn("lg:col-span-5", reversed && "lg:order-2")}
      >
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-400">
          {eyebrow}
        </p>

        <h3 className="mt-5 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-neutral-950 md:text-4xl">
          {title}
        </h3>

        <p className="mt-5 max-w-md text-base leading-7 text-neutral-600">
          {description}
        </p>

        <ul className="mt-7 space-y-3">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-3 text-sm leading-6 text-neutral-600">
              <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-orange-500" />
              {bullet}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link
            href={href}
            className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-950"
          >
            View the template
            <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-600" />
          </Link>

          <span className="font-mono text-xs text-neutral-400">{command}</span>
        </div>
      </Reveal>

      <Reveal
        delay={0.1}
        className={cn(
          "lg:col-span-7",
          reversed ? "lg:order-1" : "lg:-mr-8 xl:-mr-12"
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-[0_32px_80px_-40px_rgba(0,0,0,0.25)] transition-shadow duration-300 hover:shadow-[0_40px_90px_-40px_rgba(0,0,0,0.3)]">
          {mock}
        </div>
      </Reveal>
    </div>
  );
}

export function Templates() {
  return (
    <Section spacing="lg" id="templates" className="scroll-mt-24">
      <Container size="xl">
        <SectionHeader
          badge="Templates"
          title={
            <>
              Start from something that{" "}
              <span className="font-serif italic">already works.</span>
            </>
          }
          description="Every template is a real, thought-through interface — not a box of rectangles. Copy it in, adapt it, and make it yours."
        />

        <div className="mt-20 space-y-24">
          <TemplateFeature
            eyebrow="Template · 001"
            title="Analytics — a dashboard that earns its density"
            description="Sidebar, metrics, charts and a data table, composed into one calm screen. Built on the same components you would compose yourself — just already assembled."
            bullets={[
              "Responsive sidebar with collapsible groups",
              "SVG charts with the design system tokens",
              "Data table with sorting, filtering and empty states",
            ]}
            command="ellora add analytics"
            href="/docs/templates/dashboard"
            mock={<MockAnalytics />}
          />

          <TemplateFeature
            reversed
            eyebrow="Template · 002"
            title="Board — a workflow your team can live in"
            description="A project board with columns, tags, assignees and keyboard-driven movement. The kind of tool that disappears once the team starts using it."
            bullets={[
              "Keyboard-first column navigation",
              "Accessible drag-and-drop patterns",
              "Optimistic updates with pending states",
            ]}
            command="ellora add board"
            href="/docs/templates/dashboard"
            mock={<MockBoard />}
          />
        </div>
      </Container>
    </Section>
  );
}