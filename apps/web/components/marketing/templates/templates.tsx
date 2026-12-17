import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";
import { AuthPreview, DashboardPreview, SettingsPreview } from "./previews";

interface BlockCardProps {
  title: string;
  description: string;
  href: string;
  children: React.ReactNode;
}

function BlockCard({ title, description, href, children }: BlockCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_20px_48px_-32px_rgba(10,10,11,0.2)]"
    >
      <div className="@container overflow-hidden border-b border-line bg-soft">
        <div className="pointer-events-none origin-top scale-[0.92]">{children}</div>
      </div>

      <div className="flex items-start justify-between gap-4 p-5">
        <div>
          <h3 className="text-sm font-medium tracking-tight text-foreground">
            {title}
          </h3>
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        </div>

        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-line-strong transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      </div>
    </Link>
  );
}

export function Templates() {
  return (
    <Section spacing="lg" id="templates" className="scroll-mt-24 border-t border-line">
      <Container size="xl">
        <SectionHeader
          badge="Templates & Blocks"
          title={
            <>
              Start from something that{" "}
              <span className="italic">already works.</span>
            </>
          }
          description="Real interfaces assembled from the same components in the registry — not illustrations of interfaces. Preview the layout, inspect the pieces, then build your own version."
        />

        <Reveal className="mt-14">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(10,10,11,0.04),0_32px_80px_-48px_rgba(10,10,11,0.24)]">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-line-strong/90" />
                  <span className="size-2.5 rounded-full bg-line-strong/60" />
                  <span className="size-2.5 rounded-full bg-line-strong/40" />
                </div>
                <span className="font-mono text-[11px] text-faint">
                  templates / analytics-dashboard
                </span>
              </div>

              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
              >
                Open template
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="pointer-events-none">
              <DashboardPreview />
            </div>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Reveal delay={0.05}>
            <BlockCard
              title="Authentication"
              description="A focused sign-in screen with validation-ready fields and a clear primary action."
              href="/blocks#authentication"
            >
              <AuthPreview />
            </BlockCard>
          </Reveal>

          <Reveal delay={0.1}>
            <BlockCard
              title="Workspace settings"
              description="Switches, fields and destructive actions arranged for a settings page."
              href="/blocks#settings"
            >
              <SettingsPreview />
            </BlockCard>
          </Reveal>
        </div>

        <p className="mt-5 font-mono text-[11px] text-faint">
          Every preview is composed from installed components. Template source
          is being prepared for the registry — the pieces are available today.
        </p>
      </Container>
    </Section>
  );
}
