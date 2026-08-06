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
        setOpen((current) => !current);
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
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 0);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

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
        onClick={() => setOpen(true)}
        aria-label="Search documentation"
        className="flex h-10 w-10 items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-700 lg:w-64 lg:px-3.5 lg:text-sm"
      >
        <span className="hidden items-center gap-2.5 lg:flex">
          <Search className="h-4 w-4" />
          <span>Search docs…</span>
        </span>

        <Search className="h-4 w-4 lg:hidden" />

        <kbd className="hidden rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono text-[11px] text-neutral-400 lg:block">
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
            className="absolute inset-0 bg-neutral-950/20 backdrop-blur-sm"
          />

          <div className="absolute inset-x-4 top-[12vh] mx-auto max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-neutral-950/10">
            <div className="flex items-center gap-3 border-b border-neutral-100 px-4">
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />

              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && results[0]) {
                    navigate(results[0].href);
                  }
                }}
                placeholder="Search docs…"
                className="h-12 w-full bg-transparent text-[15px] text-neutral-950 outline-none placeholder:text-neutral-400"
              />

              <kbd className="rounded-md border border-neutral-200 px-1.5 py-0.5 font-mono text-[11px] text-neutral-400">
                esc
              </kbd>
            </div>

            <div className="max-h-[42vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-neutral-400">
                  Nothing found for &quot;{query}&quot;.
                </p>
              )}

              {results.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className="group flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-neutral-50"
                >
                  <span>
                    <span className="block text-sm font-medium text-neutral-900">
                      {item.title}
                    </span>

                    <span className="mt-0.5 block text-xs text-neutral-400">
                      {item.group}
                    </span>
                  </span>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-300 transition-colors group-hover:text-neutral-500" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-neutral-100 px-4 py-2.5 text-[11px] text-neutral-400">
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-neutral-200 px-1">↵</kbd>
                Open
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-neutral-200 px-1">esc</kbd>
                Close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}