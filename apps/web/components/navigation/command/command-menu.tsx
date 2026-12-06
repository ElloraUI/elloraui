"use client";

import { Command } from "cmdk";
import { ArrowUpRight, CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { components } from "@/config/registry";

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
    keywords: "ellora add init command line registry",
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
  {
    title: "Roadmap",
    href: "/roadmap",
    group: "Pages",
    keywords: "status planned in progress available release",
  },
];

const componentEntries: SearchEntry[] = components.map((component) => ({
  title: component.name,
  href: component.href,
  group: "Components",
  keywords: component.keywords.join(" "),
}));

interface CommandMenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = open ?? internalOpen;
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const setOpen = (value: boolean) => {
    onOpenChange?.(value);
    setInternalOpen(value);
  };

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!isOpenRef.current);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  function navigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <Command.Dialog
      open={isOpen}
      onOpenChange={setOpen}
      label="Search"
      className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]"
      overlayClassName="fixed inset-0 bg-background/70 backdrop-blur-sm"
      contentClassName="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_32px_96px_-24px_rgba(0,0,0,0.4)]"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="h-4 w-4 shrink-0 text-faint" />

        <Command.Input
          ref={inputRef}
          placeholder="Search components and docs"
          className="h-12 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-faint"
        />

        <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-faint">
          esc
        </kbd>
      </div>

      <Command.List className="max-h-[44vh] overflow-y-auto p-2">
        <Command.Empty className="px-4 py-10 text-center text-sm text-faint">
          Nothing found. Try a component name or a guide.
        </Command.Empty>

        <Command.Group
          heading="Components"
          className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-faint"
        >
          {componentEntries.map((entry) => (
            <Command.Item
              key={entry.href}
              value={`${entry.group} ${entry.title} ${entry.keywords}`}
              onSelect={() => navigate(entry.href)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left",
                "text-sm data-[selected=true]:bg-soft",
                "outline-none"
              )}
            >
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {entry.title}
                </span>
              </span>

              <ArrowUpRight className="h-4 w-4 shrink-0 text-line-strong" />
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group
          heading="Docs"
          className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-faint"
        >
          {pageEntries.map((entry) => (
            <Command.Item
              key={entry.href}
              value={`${entry.group} ${entry.title} ${entry.keywords}`}
              onSelect={() => navigate(entry.href)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left",
                "text-sm data-[selected=true]:bg-soft",
                "outline-none"
              )}
            >
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {entry.title}
                </span>
                <span className="mt-0.5 block text-xs text-faint">
                  {entry.group}
                </span>
              </span>

              <ArrowUpRight className="h-4 w-4 shrink-0 text-line-strong" />
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>

      <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-faint">
        <span className="flex items-center gap-1.5">
          <kbd className="rounded border border-line px-1">↵</kbd>
          Open
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="rounded border border-line px-1">esc</kbd>
          Close
        </span>
        <span className="ml-auto flex items-center gap-1">
          <CornerDownLeft className="h-3 w-3" />
          ElloraUI search
        </span>
      </div>
    </Command.Dialog>
  );
}