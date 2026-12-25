"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ChevronDown, Menu, MoonStar, Search, Sun, X } from "lucide-react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@elloraui/ui";

import { Logo } from "@/components/brand";
import { GithubIcon } from "@/components/icons";
import { Container } from "@/components/layout";
import { Announcement } from "@/components/marketing/announcement/announcement";
import { resourceHubGroups } from "@/config/resources";

import { cn } from "@/lib/cn";

import { CommandMenu } from "../command/command-menu";

const navItems = [
  { label: "Components", href: "/components" },
  { label: "Blocks", href: "/blocks" },
  { label: "Templates", href: "/templates" },
];

const GITHUB_URL = "https://github.com/shivamx64/elloraui";

function isActive(pathname: string, href: string): boolean {
  if (href === "/components") {
    return (
      pathname === "/components" ||
      pathname.startsWith("/components/") ||
      pathname.startsWith("/docs/components")
    );
  }

  if (href === "/templates") {
    return pathname === "/templates" || pathname.startsWith("/docs/templates");
  }

  if (href === "/blocks") {
    return pathname === "/blocks" || pathname.startsWith("/docs/blocks");
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function isResourceItemActive(pathname: string, href: string): boolean {
  if (href === "/resources") {
    return pathname === "/resources" || pathname.startsWith("/resources/");
  }

  if (href === "/docs") {
    return (
      pathname.startsWith("/docs") &&
      !pathname.startsWith("/docs/components") &&
      !pathname.startsWith("/docs/cards") &&
      !pathname.startsWith("/docs/templates") &&
      !pathname.startsWith("/docs/blocks")
    );
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

const emptySnapshot = () => () => {};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const searchButtonRef = useRef<HTMLButtonElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const mounted = useSyncExternalStore(
    emptySnapshot,
    () => true,
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";
  const isMac = mounted && navigator.platform.toUpperCase().includes("MAC");
  const resourceActive = resourceHubGroups.some((group) =>
    group.links.some((link) =>
      isResourceItemActive(pathname, link.href),
    ),
  );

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
        setCommandOpen((current) => !current);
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
      <Announcement />

      <header className="sticky top-0 z-sticky w-full border-b border-line bg-background/90 shadow-[0_1px_3px_rgba(0,0,0,0.025)] backdrop-blur-2xl">
        <Container size="xl">
          <div className="flex h-[48px] items-center justify-between gap-4">
            {/* Brand */}
            <Link
              href="/"
              onClick={closeMenu}
              aria-label="ElloraUI home"
              className="group flex h-11 shrink-0 items-center"
            >
              <span className="flex h-full items-center justify-center">
                <Logo priority />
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
                    </Link>
                  );
                })}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-medium transition-all duration-200 xl:px-3.5 xl:text-[13px]",
                        resourceActive
                          ? "bg-soft text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                          : "text-muted hover:bg-soft/70 hover:text-foreground",
                      )}
                    >
                      Resources
                      <ChevronDown
                        aria-hidden="true"
                        className="size-3 text-faint"
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-72">
                    {resourceHubGroups.map((group, groupIndex) => (
                      <div
                        key={group.title}
                        role="group"
                        aria-label={group.title}
                        className={
                          groupIndex > 0
                            ? "mt-1 border-t border-line pt-1"
                            : undefined
                        }
                      >
                        <DropdownMenuLabel className="px-2.5 pb-1 pt-1.5 text-[10px] uppercase tracking-[0.14em]">
                          {group.title}
                        </DropdownMenuLabel>

                        {group.links.map((link) => (
                          <DropdownMenuItem
                            key={link.href}
                            onSelect={() => router.push(link.href)}
                            className="flex-col items-start gap-0.5 px-2.5 py-2.5"
                          >
                            <span className="text-[13px] font-medium">
                              {link.title}
                            </span>
                            <span className="text-[11px] font-normal leading-4 text-muted">
                              {link.description}
                            </span>
                          </DropdownMenuItem>
                        ))}
                      </div>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </nav>

            {/* Navigation actions */}
            <div className="flex shrink-0 items-center gap-2">
              {/* Search */}
              <button
                ref={searchButtonRef}
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Search components and docs"
                aria-haspopup="dialog"
                aria-expanded={commandOpen}
                aria-keyshortcuts="Meta+K Control+K"
                className="group flex h-11 w-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-0 text-muted shadow-sm transition-all duration-200 hover:border-line-strong hover:bg-soft hover:text-foreground md:w-auto md:justify-start md:px-3 lg:h-9"
              >
                <Search className="size-3.5 shrink-0 transition-transform duration-200 group-hover:scale-105" />

                <span className="hidden text-xs md:inline">Search</span>

                <kbd className="hidden min-w-[52px] items-center justify-center gap-0.5 rounded border border-line bg-soft px-1.5 py-0.5 font-mono text-[10px] text-muted lg:inline-flex">
                  <span>{isMac ? "⌘" : "Ctrl"}</span>
                  <span>K</span>
                </kbd>
              </button>

              {/* GitHub */}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ElloraUI on GitHub"
                className="hidden size-11 items-center justify-center rounded-lg border border-transparent text-muted transition-all duration-200 hover:border-line hover:bg-surface hover:text-foreground md:flex lg:size-9"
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
                className="flex size-11 items-center justify-center rounded-lg border border-transparent text-muted transition-all duration-200 hover:border-line hover:bg-surface hover:text-foreground lg:size-9"
              >
                {isDark ? (
                  <Sun className="size-[17px]" />
                ) : (
                  <MoonStar className="size-[17px]" />
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen((current) => !current)}
                className="flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-foreground transition-colors hover:bg-soft lg:hidden"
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
          inert={!menuOpen}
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
                    </Link>
                  );
                })}

                {resourceHubGroups.map((group) => (
                  <div
                    key={group.title}
                    className="mt-2 border-t border-line pt-1"
                  >
                    <p className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
                      {group.title}
                    </p>

                    {group.links.map((link) => {
                      const active = isResourceItemActive(
                        pathname,
                        link.href,
                      );

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closeMenu}
                          tabIndex={menuOpen ? 0 : -1}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group flex min-h-11 items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                            active
                              ? "bg-soft text-foreground"
                              : "text-muted hover:bg-soft hover:text-foreground",
                          )}
                        >
                          <span>{link.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                ))}

                {/* Mobile actions */}
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="ElloraUI GitHub repository"
                    className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-foreground"
                  >
                    <GithubIcon size={18} />
                  </a>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                      isDark ? "Switch to light theme" : "Switch to dark theme"
                    }
                    className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-soft hover:text-foreground"
                  >
                    {isDark ? (
                      <Sun className="size-[17px]" />
                    ) : (
                      <MoonStar className="size-[17px]" />
                    )}
                  </button>
                </div>
              </nav>
            </Container>
          </div>
        </div>
      </header>

      {/* Command menu */}
      <CommandMenu
        open={commandOpen}
        onOpenChange={setCommandOpen}
        returnFocusRef={searchButtonRef}
      />
    </>
  );
}
