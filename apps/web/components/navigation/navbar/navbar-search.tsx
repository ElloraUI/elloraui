"use client";

import { ArrowUpRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { searchItems } from "./navbar.constants";

export function NavbarSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
        return;
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function openSearch() {
    setQuery("");
    setOpen(true);
  }

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return searchItems;
    }

    return searchItems.filter((item) => {
      const haystack = `${item.title} ${item.group} ${item.keywords ?? ""}`.toLowerCase();

      return haystack.includes(normalized);
    });
  }, [query]);

  function navigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search documentation"
        className="flex h-10 w-10 items-center justify-between gap-4 rounded-lg border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-foreground lg:w-72 lg:px-3.5 lg:text-sm"
      >
        <span className="hidden items-center gap-2.5 lg:flex">
          <Search className="h-4 w-4" />
          <span>Search docs</span>
        </span>

        <Search className="h-4 w-4 lg:hidden" />

        <kbd className="hidden rounded border border-line bg-soft px-1.5 py-0.5 font-mono text-[11px] text-faint lg:block">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search documentation"
          className="fixed inset-0 z-[100]"
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
          />

          <div className="absolute inset-x-4 top-[12vh] mx-auto max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_80px_-24px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 shrink-0 text-faint" />

              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && results[0]) {
                    navigate(results[0].href);
                  }
                }}
                placeholder="Search docs"
                className="h-12 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-faint"
              />

              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-faint">
                esc
              </kbd>
            </div>

            <div className="max-h-[42vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-faint">
                  Nothing found for &quot;{query}&quot;.
                </p>
              )}

              {results.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className="group flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-soft"
                >
                  <span>
                    <span className="block text-sm font-medium text-foreground">
                      {item.title}
                    </span>

                    <span className="mt-0.5 block text-xs text-faint">
                      {item.group}
                    </span>
                  </span>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-line-strong transition-colors group-hover:text-muted" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-faint">
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-line px-1">↵</kbd>
                Open
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-line px-1">esc</kbd>
                Close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}