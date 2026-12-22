import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import { ResourcesHero, ResourcesNav } from "@/components/resources";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { components } from "@/config/registry";
import { siteConfig } from "@/config/site";
import { releases } from "@/content.generated/releases";
import {
  UNRELEASED_VERSION,
  getLatestPublishedVersion,
  getNewComponentsForRelease,
  getReleaseAnchorId,
} from "@/lib/changelog";
import { formatIsoDate } from "@/lib/date";
import { breadcrumbJsonLd, buildPageMetadata, webPageJsonLd } from "@/lib/seo";

const description =
  "Release notes for ElloraUI components, the CLI and the npm package: what changed, what it means and what is deliberately not included.";

export const metadata: Metadata = buildPageMetadata({
  title: "Release notes",
  description,
  path: "/changelog",
  keywords: [
    "ElloraUI changelog",
    "ElloraUI releases",
    "React component library release notes",
  ],
});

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
        "underline decoration-line-strong underline-offset-[3px] transition-colors duration-fast ease-out hover:text-foreground hover:decoration-foreground";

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
  const latestVersion = getLatestPublishedVersion(releases);
  const latestRelease = releases.find(
    (release) => release.version === latestVersion
  );
  const latestDate = latestRelease?.date;

  const pageSchema = webPageJsonLd({
    name: "ElloraUI release notes",
    description,
    path: "/changelog",
    modifiedTime: latestDate,
    hasPart: releases.map((release) => ({
      name:
        release.version === UNRELEASED_VERSION
          ? "Unreleased changes"
          : `v${release.version}`,
      path: `/changelog#${getReleaseAnchorId(release.version)}`,
    })),
  });

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Release notes", path: "/changelog" },
  ]);

  return (
    <>
      <JsonLd data={pageSchema} id="changelog-jsonld" />
      <JsonLd data={breadcrumb} id="changelog-breadcrumb-jsonld" />

      <Navbar />
      <ResourcesNav />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ResourcesHero
          eyebrow="Release notes"
          size="hero"
          title={
            <>
              Every release,{" "}
              <span className="italic">in plain words.</span>
            </>
          }
          description="What changed, what it means and what is deliberately not included. No marketing shorthand. Generated from the repository's CHANGELOG.md."
          meta={
            <>
              {latestVersion && (
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                  Latest v{latestVersion}
                </span>
              )}
              {latestDate && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-line-strong"
                  />
                  <span>
                    Released{" "}
                    <time dateTime={latestDate}>
                      {formatIsoDate(latestDate)}
                    </time>
                  </span>
                </>
              )}
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-line-strong"
              />
              <span>
                {releases.length} {releases.length === 1 ? "entry" : "entries"}
              </span>
            </>
          }
        />

        <Container size="lg" className="py-16 lg:py-20">
          <div className="space-y-14">
            {releases.map((release) => {
              const isUnreleased = release.version === UNRELEASED_VERSION;
              const isLatest = release.version === latestVersion;
              const newComponents = getNewComponentsForRelease(
                release.version,
                components
              );
              const anchorId = getReleaseAnchorId(release.version);
              const dateLabel = formatIsoDate(release.date);

              return (
                <article
                  key={release.version}
                  id={anchorId}
                  className="grid scroll-mt-24 gap-8 border-b border-line pb-14 last:border-b-0 last:pb-0 lg:grid-cols-[180px_1fr]"
                >
                  <header>
                    <h2 className="font-mono text-sm text-foreground">
                      {isUnreleased ? "Unreleased" : `v${release.version}`}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-faint">
                      {isUnreleased ? (
                        "Work in progress"
                      ) : (
                        <time dateTime={release.date}>{dateLabel}</time>
                      )}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {isUnreleased && (
                        <Badge variant="soft">In progress</Badge>
                      )}
                      {isLatest && <Badge variant="soft">Latest</Badge>}
                    </div>
                  </header>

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
                          New components{" "}
                          <span className="font-mono text-[10px] tracking-normal">
                            ({newComponents.length})
                          </span>
                        </h3>
                        <ul className="mt-3.5 grid gap-x-5 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3">
                          {newComponents.map((component) => (
                            <li key={component.slug}>
                              <Link
                                href={component.href}
                                className="inline-flex min-h-11 items-center text-sm leading-6 text-muted underline decoration-line underline-offset-[3px] transition-colors duration-fast ease-out hover:text-foreground hover:decoration-foreground"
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
            <div className="flex flex-wrap items-center gap-x-5">
              <Link
                href={`${siteConfig.links.github}/blob/main/CHANGELOG.md`}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground"
              >
                CHANGELOG.md
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href={`${siteConfig.links.github}/commits/main`}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground"
              >
                Browse commits
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
