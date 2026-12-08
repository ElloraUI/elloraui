"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

import { ArrowRight, Menu, MoonStar, Search, Sun, X } from "lucide-react";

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

const GITHUB_URL = "https://github.com/shivamx64/elloraui";
const INSTALLATION_URL = "/docs/getting-started/installation";

function isActive(pathname: string, href: string): boolean {
  if (href === "/components") {
    return (
      pathname === "/components" || pathname.startsWith("/docs/components")
    );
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
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";

  useEffect(() => {
    // Close mobile navigation after route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  // Keyboard shortcut for search.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const modifier = isMac ? event.metaKey : event.ctrlKey;

      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }

      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-line bg-background/90 shadow-[0_1px_3px_rgba(0,0,0,0.025)] backdrop-blur-2xl">
        <Container size="xl">
          <div className="flex h-[48px] items-center justify-between gap-4">
            {/* Brand */}
            <Link
              href="/"
              onClick={closeMenu}
              aria-label="ElloraUI home"
              className="group flex shrink-0 items-center gap-2.5"
            >
              <span className="relative flex size-[33px] shrink-0 items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <Image
                  src="/logos/elloraui-logo.png"
                  alt="ElloraUI"
                  width={33}
                  height={33}
                  priority
                  className="h-[34px] w-[34px] object-contain"
                />
              </span>

              <span className="text-[20px] font-semibold tracking-[-0.055em] text-foreground">
                Ellora<span className="text-muted">UI</span>
              </span>
            </Link>

            {/* Desktop navigation */}
            <nav
              aria-label="Primary"
              className="hidden flex-1 items-center justify-center lg:flex"
            >
              <div className="flex items-center gap-0.5 rounded-full p-1">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-medium transition-all duration-200 xl:px-3.5 xl:text-[13px]",
                        active
                          ? "bg-soft text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                          : "text-muted hover:bg-soft/70 hover:text-foreground",
                      )}
                    >
                      {item.label}

                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-blue-500/70 to-transparent"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* Navigation actions */}
            <div className="flex shrink-0 items-center gap-2">
              {/* Search */}
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Search documentation"
                className="group flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-muted shadow-sm transition-all duration-200 hover:border-line-strong hover:bg-soft hover:text-foreground sm:px-3"
              >
                <Search className="size-3.5 shrink-0 transition-transform duration-200 group-hover:scale-105" />

                <span className="hidden text-xs md:inline">Search</span>

                <kbd className="hidden items-center gap-0.5 rounded border border-line bg-soft px-1.5 py-0.5 font-mono text-[10px] text-faint md:inline-flex">
                  <span>⌘</span>
                  <span>K</span>
                </kbd>
              </button>

              {/* GitHub */}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ElloraUI on GitHub"
                className="hidden size-9 items-center justify-center rounded-lg border border-transparent text-muted transition-all duration-200 hover:border-line hover:bg-surface hover:text-foreground sm:flex"
              >
                <GithubIcon size={18} />
              </a>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  isDark ? "Switch to light theme" : "Switch to dark theme"
                }
                className="flex size-9 items-center justify-center rounded-lg border border-transparent text-muted transition-all duration-200 hover:border-line hover:bg-surface hover:text-foreground"
              >
                {isDark ? (
                  <Sun className="size-[17px]" />
                ) : (
                  <MoonStar className="size-[17px]" />
                )}
              </button>

              {/* Get started */}
              <div className="hidden md:block">
                <Button href={INSTALLATION_URL} size="sm" arrow>
                  Get started
                </Button>
              </div>

              {/* Mobile menu toggle */}
              <button
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen((current) => !current)}
                className="flex size-9 items-center justify-center rounded-lg border border-line bg-surface text-foreground transition-colors hover:bg-soft lg:hidden"
              >
                {menuOpen ? (
                  <X className="size-[18px]" />
                ) : (
                  <Menu className="size-[18px]" />
                )}
              </button>
            </div>
          </div>
        </Container>

        {/* Mobile navigation */}
        <div
          id="mobile-navigation"
          aria-hidden={!menuOpen}
          className={cn(
            "grid overflow-hidden border-t border-line bg-background transition-[grid-template-rows,opacity] duration-300 ease-out lg:hidden",
            menuOpen
              ? "grid-rows-[1fr] opacity-100"
              : "pointer-events-none grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <Container size="xl">
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col py-3"
              >
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      tabIndex={menuOpen ? 0 : -1}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-soft text-foreground"
                          : "text-muted hover:bg-soft hover:text-foreground",
                      )}
                    >
                      <span>{item.label}</span>

                      <ArrowRight
                        className={cn(
                          "size-4 transition-all duration-200",
                          active
                            ? "text-blue-500"
                            : "translate-x-[-4px] text-faint opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                        )}
                      />
                    </Link>
                  );
                })}

                {/* Mobile actions */}
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
                  <Button
                    href={INSTALLATION_URL}
                    className="flex-1"
                    onClick={closeMenu}
                    arrow
                  >
                    Get started
                  </Button>

                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="ElloraUI GitHub repository"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-foreground"
                  >
                    <GithubIcon size={18} />
                  </a>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                      isDark ? "Switch to light theme" : "Switch to dark theme"
                    }
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-foreground"
                  >
                    {isDark ? (
                      <Sun className="size-[17px]" />
                    ) : (
                      <MoonStar className="size-[17px]" />
                    )}
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 pb-2 text-[10px] text-faint">
                  <span className="size-1.5 rounded-full bg-blue-500" />
                  <span>Build beautiful interfaces with ElloraUI</span>
                </div>
              </nav>
            </Container>
          </div>
        </div>
      </header>

      {/* Command menu */}
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  );
}
