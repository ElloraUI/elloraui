import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import { Badge } from "@/components/ui/badge";
import { components } from "@/config/registry";
import { releases } from "@/content.generated/releases";

export const metadata: Metadata = {
  title: "Release notes",
  description:
    "Release notes for ElloraUI components, the CLI and the npm package.",
};

function renderInline(text: string) {
  // Keep the CHANGELOG readable as plain Markdown while rendering the small
  // inline subset the release notes use: code spans, bold and links.
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded-[3px] bg-soft px-1 py-px font-mono text-[0.86em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-medium text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const className =
        "underline decoration-line-strong underline-offset-[3px] transition-colors hover:text-foreground hover:decoration-foreground";

      return href.startsWith("http") ? (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noreferrer"
          className={className}
        >
          {label}
        </a>
      ) : (
        <Link key={index} href={href} className={className}>
          {label}
        </Link>
      );
    }

    return part;
  });
}

export default function ChangelogPage() {
  const latestVersion = releases[0]?.version;

  return (
    <>
      <Navbar />
      <main>
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                <span className="h-px w-8 bg-line-strong" />
                Release notes
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                Every release,{" "}
                <span className="italic">in plain words.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
                What changed, what it means and what is deliberately not
                included. No marketing shorthand. Generated from the
                repository&apos;s CHANGELOG.md.
              </p>
            </div>
          </Container>
        </section>

        <Container size="lg" className="py-16 lg:py-20">
          <div className="space-y-14">
            {releases.map((release) => {
              const newComponents = components.filter(
                (component) =>
                  component.addedIn === release.version ||
                  (release.version === "0.1.0" && !component.addedIn),
              );
              const isLatest = release.version === latestVersion;

              return (
                <article
                  key={release.version}
                  className="grid gap-8 border-b border-line pb-14 last:border-b-0 last:pb-0 lg:grid-cols-[180px_1fr]"
                >
                  <div>
                    <h2 className="font-mono text-sm text-foreground">
                      v{release.version}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-faint">
                      {release.date}
                    </p>
                    {isLatest && (
                      <Badge variant="soft" className="mt-3">
                        Latest
                      </Badge>
                    )}
                  </div>

                  <div>
                    <div className="space-y-8">
                      {release.groups.map((group) => (
                        <section key={group.title}>
                          <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-faint">
                            {group.title}
                          </h3>
                          <ul className="mt-3.5 space-y-2.5">
                            {group.items.map((item) => (
                              <li
                                key={item}
                                className="flex gap-3 text-sm leading-6 text-muted"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-2.5 size-1 shrink-0 rounded-full bg-foreground/70"
                                />
                                <span>{renderInline(item)}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))}
                    </div>

                    {newComponents.length > 0 && (
                      <section className="mt-8 border-t border-line pt-6">
                        <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-faint">
                          New components
                        </h3>
                        <ul className="mt-3.5 grid gap-x-5 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
                          {newComponents.map((component) => (
                            <li key={component.slug}>
                              <Link
                                href={component.href}
                                className="text-sm leading-6 text-muted underline decoration-line underline-offset-[3px] transition-colors hover:text-foreground hover:decoration-foreground"
                              >
                                {component.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="text-sm text-muted">
              Looking for the source of a change? The full history lives with
              the code.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="https://github.com/shivamx64/elloraui/blob/main/CHANGELOG.md"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                CHANGELOG.md
                <ArrowUpRight className="size-3.5 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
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
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
