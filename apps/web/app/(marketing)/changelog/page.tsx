import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Release notes for ElloraUI components, the CLI and the npm package.",
};

const entries = [
  {
    version: "0.2.0",
    date: "December 2026",
    status: "Cards",
    summary:
      "The Cards family arrives: nine production surfaces, dependency-free pointer interactions and a catalogue that keeps documentation in one place.",
    added: [
      "`Card`, `TiltCard`, `SpotlightCard`, `ImageCard`, `FeatureCard`, `GlassCard`, `ProfileCard`, `StatsCard` and `ProductCard`.",
      "`CardContent` with `CardBody` kept as a deprecated alias for existing installs.",
      "Pointer-driven 3D tilt and spotlight effects with touch and reduced-motion fallbacks.",
      "A homepage Cards showcase, a refreshed hero background and a v0.2.0 announcement bar.",
      "Card documentation with live previews, props, customisation and manual registry access.",
    ],
    notes: [
      "Component docs now open under `/components/[slug]`; old `/docs/components/*` and `/docs/cards/*` links redirect permanently.",
      "The npm packages remain prepared locally. Publishing is still a separate, explicit step.",
    ],
  },
  {
    version: "0.1.0",
    date: "December 2026",
    status: "Initial release",
    summary:
      "The first distributable version of ElloraUI: a package, a copy-and-own CLI and the full component catalog.",
    added: [
      "`@elloraui/ui` with ESM and CommonJS builds, TypeScript declarations and a single Tailwind v4 stylesheet.",
      "`@elloraui/cli` with `add`, `list` and `remove`, a bundled registry and a hash-tracked manifest.",
      "35 components in the registry, including the ten core release components: Button, Input, Textarea, Checkbox, Switch, Badge, Avatar, Separator, Tabs and Toast.",
      "Light and dark token sets, reduced-motion handling and keyboard interaction across the catalog.",
      "Documentation for every component, plus block previews, template previews, live component demos and search.",
    ],
    notes: [
      "The package and CLI are prepared for their first public publish. Until that step is approved, install commands describe the release candidate rather than a live registry entry.",
      "Template and block source distribution is not part of this release; the site previews the layouts, and the roadmap tracks the copyable source.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                <span className="h-px w-8 bg-line-strong" />
                Changelog
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                Every release,{" "}
                <span className="italic">in plain words.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
                What changed, what it means and what is deliberately not
                included. No marketing shorthand.
              </p>
            </div>
          </Container>
        </section>

        <Container size="lg" className="py-16 lg:py-20">
          <div className="space-y-14">
            {entries.map((entry) => (
              <article
                key={entry.version}
                className="grid gap-8 border-b border-line pb-14 lg:grid-cols-[180px_1fr]"
              >
                <div>
                  <p className="font-mono text-sm text-foreground">
                    v{entry.version}
                  </p>
                  <p className="mt-1 text-sm text-faint">{entry.date}</p>
                  <Badge variant="soft" className="mt-3">
                    {entry.status}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                    {entry.summary}
                  </h2>

                  <h3 className="mt-8 text-xs font-medium uppercase tracking-[0.16em] text-faint">
                    Added
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {entry.added.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-sm leading-6 text-muted"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1 shrink-0 rounded-full bg-foreground"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="mt-8 text-xs font-medium uppercase tracking-[0.16em] text-faint">
                    Notes
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {entry.notes.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-sm leading-6 text-muted"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1 shrink-0 rounded-full bg-line-strong"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button
                      href="/docs/getting-started/installation"
                      variant="secondary"
                      size="sm"
                      arrow
                    >
                      Installation guide
                    </Button>
                    <Button href="/roadmap" variant="ghost" size="sm">
                      Roadmap
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted">
              Looking for the source of a change? The repository is public.
            </p>
            <Link
              href="https://github.com/shivamx64/elloraui/commits/main"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
            >
              Browse commits
              <ArrowUpRight className="size-3.5 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
