"use client";

import GithubSlugger from "github-slugger";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

const emptySubscribe = () => () => {};

const slugger = new GithubSlugger();
const tocCache = new Map<string, TOCItem[]>();

function collectHeadings(pathname: string): TOCItem[] {
  const cached = tocCache.get(pathname);

  if (cached) {
    return cached;
  }

  const article = document.querySelector("main article");
  const headings = article
    ? Array.from(
        article.querySelectorAll<HTMLHeadingElement>("h2, h3, h4")
      )
    : [];

  slugger.reset();

  const items = headings.map((heading) => {
    const text = heading.textContent?.trim() ?? "";

    return {
      id: heading.id || slugger.slug(text),
      text,
      level: Number(heading.tagName.slice(1)),
    };
  });

  tocCache.set(pathname, items);

  return items;
}

export function DocsTOC() {
  const pathname = usePathname();

  const items = useSyncExternalStore(
    emptySubscribe,
    () => collectHeadings(pathname),
    () => []
  );

  const activeId = useScrollSpy(items);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          On this page
        </h3>

        <nav className="mt-4">
          <ul className="space-y-0.5 border-l border-line">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={cn(
                    "-ml-px block border-l py-1.5 pr-3 text-[13px] leading-5 transition-colors",
                    item.level === 3 && "pl-4",
                    item.level === 4 && "pl-8",
                    activeId === item.id
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-faint hover:border-line-strong hover:text-muted"
                  )}
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="rounded-xl border border-line bg-soft p-5">
        <p className="text-sm font-medium text-foreground">
          Found an issue?
        </p>

        <p className="mt-1.5 text-sm leading-6 text-muted">
          Help improve this page by contributing on GitHub.
        </p>

        <a
          href="https://github.com/shivamx64/elloraui"
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-foreground transition-opacity hover:opacity-70"
        >
          Contribute
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

function useScrollSpy(items: TOCItem[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -60% 0px",
        threshold: 0,
      }
    );

    for (const item of items) {
      const element = document.getElementById(item.id);

      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [items]);

  return activeId;
}