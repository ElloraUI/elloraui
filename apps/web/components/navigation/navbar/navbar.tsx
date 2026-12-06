"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Menu, MoonStar, Search, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

import { GithubIcon } from "@/components/icons";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/cn";

import { CommandMenu } from "../command/command-menu";

const navItems = [
  { label: "Components", href: "/components" },
  { label: "Templates", href: "/templates" },
  { label: "Blocks", href: "/blocks" },
  { label: "Guides", href: "/docs/guides/theming" },
  { label: "Docs", href: "/docs" },
  { label: "Roadmap", href: "/roadmap" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/components") {
    return pathname === "/components" || pathname.startsWith("/docs/components");
  }

  if (href === "/templates") {
    return pathname === "/templates" || pathname.startsWith("/docs/templates");
  }

  if (href === "/docs/guides/theming") {
    return pathname.startsWith("/docs/guides");
  }

  if (href === "/docs") {
    return (
      pathname.startsWith("/docs") &&
      !pathname.startsWith("/docs/components") &&
      !pathname.startsWith("/docs/templates") &&
      !pathname.startsWith("/docs/guides")
    );
  }

  return pathname === href;
}

const emptySnapshot = () => () => {};

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const mounted = useSyncExternalStore(
    emptySnapshot,
    () => true,
    () => false
  );

  useEffect(() => {
    // Pathname changes = navigation = close mobile menu
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-xl">
      <Container size="xl">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-[17px] font-medium tracking-[-0.04em] text-foreground transition-opacity hover:opacity-80"
            aria-label="ElloraUI home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-foreground">
              ◆
            </span>
            <span>ElloraUI</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-6">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative text-[13px] font-medium transition-colors xl:text-sm",
                    active
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-[21px] left-0 right-0 h-px bg-foreground"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-surface px-2.5 text-sm text-faint transition-colors hover:border-line-strong hover:text-muted sm:px-3"
              aria-label="Open search"
            >
              <Search className="size-4" />
              <span className="hidden text-sm md:inline">Search</span>
              <kbd className="hidden rounded border border-line bg-soft px-1.5 py-0.5 font-mono text-[11px] text-faint md:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href="https://github.com/shivamx64/elloraui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub repository"
              className="hidden size-10 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground sm:flex"
            >
              <GithubIcon size={18} />
            </a>

            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label={
                mounted && resolvedTheme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="flex size-10 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="size-[18px]" />
              ) : (
                <MoonStar className="size-[18px]" />
              )}
            </button>

            <Button
              href="/docs/getting-started/installation"
              size="sm"
              className="hidden md:inline-flex"
            >
              Get started
            </Button>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((current) => !current)}
              className="flex size-10 items-center justify-center rounded-lg border border-line bg-surface text-foreground lg:hidden"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </Container>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-line bg-background lg:hidden"
        >
          <Container size="xl">
            <nav aria-label="Mobile" className="flex flex-col py-3">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between border-b border-line py-3.5 text-[15px] font-medium last:border-0",
                      active ? "text-foreground" : "text-muted"
                    )}
                  >
                    {item.label}
                    {active && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                        here
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="mt-4 flex items-center gap-2">
                <Button
                  href="/docs/getting-started/installation"
                  className="flex-1"
                  onClick={closeMenu}
                >
                  Get started
                </Button>

                <a
                  href="https://github.com/shivamx64/elloraui"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub repository"
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted"
                >
                  <GithubIcon size={18} />
                </a>
              </div>
            </nav>
          </Container>
        </div>
      )}

      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}
