"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "@/components/layout";
import { resourceHubGroups } from "@/config/resources";
import { cn } from "@/lib/cn";

const libraryLinks = resourceHubGroups[0].links;
const productLinks = resourceHubGroups[1].links;

const linkClasses =
  "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors duration-fast ease-out";

function isActive(pathname: string, href: string): boolean {
  if (href === "/resources") {
    return pathname === "/resources";
  }

  if (href === "/docs") {
    return (
      pathname.startsWith("/docs") &&
      !pathname.startsWith("/docs/components") &&
      !pathname.startsWith("/docs/cards") &&
      !pathname.startsWith("/docs/blocks") &&
      !pathname.startsWith("/docs/templates")
    );
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Shared resource navigation. It sits directly under the primary navbar on
 * the hub, category pages, article pages, release notes and roadmap so all
 * five surfaces expose the same two groups: Library and Product.
 */
export function ResourcesNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-line bg-background">
      <Container size="xl">
        <nav
          aria-label="Resources"
          className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 py-2 no-scrollbar"
        >
          {libraryLinks.map((link) => {
            const active = isActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  linkClasses,
                  active
                    ? "bg-soft text-foreground"
                    : "text-muted hover:bg-soft/60 hover:text-foreground"
                )}
              >
                {link.title}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            className="mx-1.5 h-5 w-px shrink-0 bg-line"
          />

          {productLinks.map((link) => {
            const active = isActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  linkClasses,
                  active
                    ? "bg-soft text-foreground"
                    : "text-muted hover:bg-soft/60 hover:text-foreground"
                )}
              >
                {link.title}
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
