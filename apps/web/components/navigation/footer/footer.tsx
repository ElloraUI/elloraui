import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand";
import { Container } from "@/components/layout";

import { footerSections } from "./footer.constants";

export function Footer() {
  return (
    <footer className="border-t border-line bg-soft/40">
      <Container size="xl">
        <div className="grid gap-12 py-16 md:grid-cols-[1.4fr_2fr] md:py-20">
          <div>
            <Link
              href="/"
              className="-my-2 inline-flex items-center py-2"
            >
              <Logo />
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              Production-ready React components. Install the package, or
              copy the source and own every line. Typed, accessible and free.
            </p>

            <Link
              href="/changelog"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-success" />
              </span>
              v0.3.0 — early access
            </Link>

            <p className="mt-4 font-mono text-[11px] text-muted">
              MIT licensed · React 19 · Tailwind CSS v4
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                  {section.title}
                </h3>

                <ul className="mt-4 space-y-3">
                  {section.links.map((link) =>
                    link.soon ? (
                      <li key={link.title}>
                        <span className="flex items-center gap-2 text-sm text-faint">
                          {link.title}
                          <span className="rounded-full border border-line px-1.5 py-0.5 text-[10px] font-medium text-faint">
                            soon
                          </span>
                        </span>
                      </li>
                    ) : (
                      <li key={link.title}>
                        <Link
                          href={link.href}
                          target={link.external ? "_blank" : undefined}
                          rel={link.external ? "noreferrer" : undefined}
                          className="group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-foreground"
                        >
                          {link.title}
                          {link.external && (
                            <ArrowUpRight className="h-3 w-3 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          )}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-line py-8 text-sm text-muted md:flex-row">
          <p>© {new Date().getFullYear()} ElloraUI. Released under the MIT License.</p>

          <p className="flex items-center gap-2 text-muted">
            Crafted for developers who care about design.
          </p>
        </div>
      </Container>
    </footer>
  );
}