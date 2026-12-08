import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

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
              className="flex items-center gap-2.5 text-lg font-medium tracking-[-0.04em] text-foreground"
            >
              <span className="relative flex size-[33px] shrink-0 items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <Image
                  src="/logos/logo.png"
                  alt="ElloraUI"
                  width={33}
                  height={33}
                  priority
                  className="h-[33px] w-[33px] object-contain"
                />
              </span>
              ElloraUI
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              Production-ready React components. Install the package, or
              copy the source and own every line. Typed, accessible and free.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-success" />
              </span>
              v0.1.0 — early access
            </div>

            <p className="mt-4 font-mono text-[11px] text-faint">
              MIT licensed · React 19 · Tailwind CSS v4
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-faint">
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

          <p className="flex items-center gap-2 text-faint">
            Crafted for developers who care about design.
          </p>
        </div>
      </Container>
    </footer>
  );
}