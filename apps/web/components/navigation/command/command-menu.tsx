"use client";

import { Command } from "cmdk";
import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type RefObject } from "react";

import { resourceCategories, resourceHubGroups } from "@/config/resources";
import { resourcesMeta } from "@/content.generated/resources-meta";
import { getComponentGroups, isNew, searchScore } from "@/lib/catalog";

import { cn } from "@/lib/cn";

interface SearchEntry {
  title: string;
  href: string;
  group: string;
  keywords?: string;
}

const pageEntries: SearchEntry[] = [
  {
    title: "Introduction",
    href: "/docs/getting-started/introduction",
    group: "Getting started",
    keywords: "overview philosophy what is elloraui",
  },
  {
    title: "Installation",
    href: "/docs/getting-started/installation",
    group: "Getting started",
    keywords: "setup install pnpm npm yarn bun cli",
  },
  {
    title: "CLI",
    href: "/docs/getting-started/cli",
    group: "Getting started",
    keywords: "ellora add command line registry",
  },
  {
    title: "Theming",
    href: "/docs/guides/theming",
    group: "Guides",
    keywords: "theme tokens css design system",
  },
  {
    title: "Dark mode",
    href: "/docs/guides/dark-mode",
    group: "Guides",
    keywords: "theme dark light toggle",
  },
  {
    title: "Animations",
    href: "/docs/guides/animations",
    group: "Guides",
    keywords: "motion transition animation",
  },
  {
    title: "Templates",
    href: "/templates",
    group: "Pages",
    keywords: "dashboard authentication settings starter layout",
  },
  {
    title: "Blocks",
    href: "/blocks",
    group: "Pages",
    keywords: "sections patterns composed authentication settings stats search",
  },
];

const resourceCategoryNouns = new Map<string, string>(
  resourceCategories.map((category) => [category.id, category.noun]),
);

const resourceEntries: SearchEntry[] = [
  ...resourceHubGroups.flatMap((group) =>
    group.links.map((link) => ({
      title: link.title,
      href: link.href,
      group: group.title,
      keywords: `${link.description} resources library product`,
    })),
  ),
  ...resourcesMeta.map((resource) => ({
    title: resource.title,
    href: resource.url,
    group: resourceCategoryNouns.get(resource.category) ?? "Resource",
    keywords: `${resource.category} ${resource.description}`,
  })),
];

const groupHeadingClasses =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted";

const itemClasses = cn(
  "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left",
  "text-sm data-[selected=true]:bg-soft",
  "outline-none",
);

interface CommandMenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function CommandMenu({
  open,
  onOpenChange,
  returnFocusRef,
}: CommandMenuProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipFocusRestore = useRef(false);
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const titleId = useId();

  const isOpen = open ?? internalOpen;
  const groups = getComponentGroups();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 0);
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [isOpen]);

  function setOpen(value: boolean) {
    onOpenChange?.(value);
    setInternalOpen(value);

    if (!value) {
      setQuery("");
    }
  }

  function navigate(href: string) {
    skipFocusRestore.current = true;
    setOpen(false);
    router.push(href);
  }

  function handleClose() {
    setOpen(false);

    if (!skipFocusRestore.current) {
      returnFocusRef?.current?.focus();
    }

    skipFocusRestore.current = false;
  }

  function clearSearch() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
      className="fixed left-1/2 top-[12vh] m-0 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-surface p-0 text-foreground shadow-[0_32px_96px_-24px_rgba(0,0,0,0.4)] outline-none backdrop:bg-background/70 backdrop:backdrop-blur-sm"
    >
      <h2 id={titleId} className="sr-only">
        Search components and docs
      </h2>

      <Command
        label="Search components and docs"
        filter={searchScore}
        className="flex w-full flex-col"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 transition-colors focus-within:bg-soft/40 focus-within:ring-2 focus-within:ring-inset focus-within:ring-foreground">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-faint" />

          <Command.Input
            ref={inputRef}
            value={query}
            onValueChange={setQuery}
            placeholder="Search components and docs"
            className="command-input h-12 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-faint"
          />

          {query ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-soft hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : (
            <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-muted">
              esc
            </kbd>
          )}
        </div>

        <Command.List className="max-h-[44vh] overflow-y-auto p-2">
          <Command.Empty
            role="status"
            className="px-4 py-10 text-center text-sm leading-6 text-muted"
          >
            {query
              ? `No matches for “${query}”. Try a component name, a category like Forms, or installation.`
              : "Type a component name, a category, or a docs page."}
          </Command.Empty>

          {groups.map((group) => (
            <Command.Group
              key={group.category}
              heading={group.category}
              className={groupHeadingClasses}
            >
              {group.items.map((component) => (
                <Command.Item
                  key={component.href}
                  value={component.name}
                  keywords={[
                    component.category,
                    component.description,
                    ...component.keywords,
                  ]}
                  onSelect={() => navigate(component.href)}
                  className={itemClasses}
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-medium text-foreground">
                      <span className="truncate">{component.name}</span>

                      {isNew(component) && (
                        <span className="shrink-0 rounded-full border border-line px-1.5 py-px text-[10px] font-medium text-muted">
                          New
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {component.category}
                    </span>
                  </span>

                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-line-strong"
                  />
                </Command.Item>
              ))}
            </Command.Group>
          ))}

          <Command.Group heading="Docs" className={groupHeadingClasses}>
            {pageEntries.map((entry) => (
              <Command.Item
                key={entry.href}
                value={entry.title}
                keywords={[entry.group, entry.keywords ?? ""]}
                onSelect={() => navigate(entry.href)}
                className={itemClasses}
              >
                <span className="min-w-0">
                  <span className="block font-medium text-foreground">
                    {entry.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {entry.group}
                  </span>
                </span>

                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-line-strong"
                />
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Resources" className={groupHeadingClasses}>
            {resourceEntries.map((entry) => (
              <Command.Item
                key={entry.href}
                value={entry.title}
                keywords={[entry.group, entry.keywords ?? ""]}
                onSelect={() => navigate(entry.href)}
                className={itemClasses}
              >
                <span className="min-w-0">
                  <span className="block font-medium text-foreground">
                    {entry.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {entry.group}
                  </span>
                </span>

                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-line-strong"
                />
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <kbd aria-hidden="true" className="rounded border border-line px-1">
              ↵
            </kbd>
            Open
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-line px-1">esc</kbd>
            Close
          </span>
          <span className="ml-auto flex items-center gap-1">
            <CornerDownLeft aria-hidden="true" className="h-3 w-3" />
            ElloraUI search
          </span>
        </div>
      </Command>
    </dialog>
  );
}
