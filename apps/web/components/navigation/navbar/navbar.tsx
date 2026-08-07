"use client";

import { Menu, MoonStar, Search, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";

import { GithubIcon } from "@/components/icons";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/cn";

import { CommandMenu } from "../command/command-menu";

const navItems = [
  { label: "Components", href: "/components" },
  { label: "Templates", href: "/docs/templates/dashboard" },
  { label: "Guides", href: "/docs/guides/theming" },
  { label: "Docs", href: "/docs" },
  { label: "Roadmap", href: "/roadmap" },
];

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/80 backdrop-blur-xl">
      <Container size="xl">
        <div className="flex h-16 items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[17px] font-medium tracking-[-0.04em] text-foreground transition-opacity hover:opacity-80"
            aria-label="ElloraUI home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-foreground">
              ◆
            </span>
            <span className="hidden sm:inline">ElloraUI</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => {
              const active =
                item.href === "/docs"
                  ? pathname.startsWith("/docs")
                  : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative text-sm font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-sm text-faint transition-colors hover:border-line-strong hover:text-muted"
              aria-label="Open search"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-sm sm:inline">Search</span>
              <kbd className="hidden rounded border border-line bg-soft px-1.5 py-0.5 font-mono text-[11px] text-faint md:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href="https://github.com/shivamx64/elloraui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              <GithubIcon size={18} />
            </a>

            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <MoonStar className="h-[18px] w-[18px]" />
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
              onClick={() => setMenuOpen((current) => !current)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-foreground lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Container>

      {menuOpen && (
        <div className="border-t border-line bg-background lg:hidden">
          <Container size="xl">
            <nav aria-label="Mobile" className="flex flex-col py-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="border-b border-line py-3.5 text-[15px] font-medium text-foreground last:border-0"
                >
                  {item.label}
                </Link>
              ))}

              <Button
                href="/docs/getting-started/installation"
                className="mt-4"
              >
                Get started
              </Button>
            </nav>
          </Container>
        </div>
      )}

      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}