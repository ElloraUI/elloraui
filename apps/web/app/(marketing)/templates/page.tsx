import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import {
  AuthPreview,
  DashboardPreview,
  SettingsPreview,
} from "@/components/marketing/templates/previews";
import { Footer, Navbar } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Complete interface previews assembled from ElloraUI components — dashboards, authentication and settings.",
};

const componentsUsed = [
  { label: "Button", href: "/docs/components/button" },
  { label: "Input", href: "/docs/components/input" },
  { label: "Switch", href: "/docs/components/switch" },
  { label: "Badge", href: "/docs/components/badge" },
  { label: "Avatar", href: "/docs/components/avatar" },
  { label: "Table", href: "/docs/components/table" },
  { label: "Progress", href: "/docs/components/progress" },
  { label: "Tabs", href: "/docs/components/tabs" },
];

export default function TemplatesPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                <span className="h-px w-8 bg-line-strong" />
                Templates
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                Start from something that{" "}
                <span className="italic">already works.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
                Complete interface previews assembled from the same components
                you can install today. No static illustrations — every screen is
                rendered live with the design tokens.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {componentsUsed.map((component) => (
                  <Link
                    key={component.href}
                    href={component.href}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
                  >
                    {component.label}
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <Container size="xl" className="py-16 lg:py-20">
          <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                  Template · 001
                </p>
                <h2 className="mt-3 text-display-sm font-medium tracking-[-0.03em] text-foreground">
                  Analytics dashboard
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                  A calm, data-dense overview: navigation, metric cards, a
                  revenue chart, a project table and an activity feed.
                </p>
              </div>

              <Link
                href="/blocks"
                className="group inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                See the blocks
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(10,10,11,0.04),0_32px_80px_-48px_rgba(10,10,11,0.24)]">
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
                <span className="rounded-full border border-line bg-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  Preview
                </span>
              </div>

              <div className="pointer-events-none">
                <DashboardPreview />
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="border-b border-line px-4 py-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                    Template · 002
                  </span>
                </div>
                <div className="pointer-events-none">
                  <AuthPreview />
                </div>
                <div className="border-t border-line px-4 py-3">
                  <p className="text-sm font-medium text-foreground">
                    Authentication
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Sign-in, session and third-party provider states.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="border-b border-line px-4 py-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                    Template · 003
                  </span>
                </div>
                <div className="pointer-events-none">
                  <SettingsPreview />
                </div>
                <div className="border-t border-line px-4 py-3">
                  <p className="text-sm font-medium text-foreground">
                    Workspace settings
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Notification, profile and save states.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-line bg-soft p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                Availability
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                These templates are live previews composed from installed
                components. Template source distribution is on the roadmap;
                the components used here are available today. We label
                previews clearly rather than shipping a download that does not
                work.
              </p>
            </div>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
