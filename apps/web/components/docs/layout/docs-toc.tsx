"use client";

import GithubSlugger from "github-slugger";
import { Bug, Lightbulb, Star } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

const REPO_URL = "https://github.com/shivamx64/elloraui";

const contributeLinks = [
  { label: "Report an issue", href: `${REPO_URL}/issues/new`, icon: Bug },
  {
    label: "Request a feature",
    href: `${REPO_URL}/issues/new`,
    icon: Lightbulb,
  },
  { label: "Star on GitHub", href: REPO_URL, icon: Star },
];

/* -------------------------------------------------------------------------- */
/* Headings store                                                             */
/*                                                                            */
/* Headings live in the DOM (rendered from MDX), so the DOM acts as an        */
/* external store: subscribe with a MutationObserver and return a cached     */
/* snapshot so React gets the same reference unless the headings changed.    */
/* -------------------------------------------------------------------------- */

const EMPTY: TOCItem[] = [];

let cache: { key: string; items: TOCItem[] } = { key: "", items: EMPTY };

function readHeadings(): TOCItem[] {
  const article = document.querySelector("main article");

  if (!article) {
    return EMPTY;
  }

  const slugger = new GithubSlugger();

  return Array.from(
    article.querySelectorAll<HTMLHeadingElement>("h2, h3, h4")
  ).map((heading) => {
    const text = heading.textContent?.trim() ?? "";

    return {
      id: heading.id || slugger.slug(text),
      text,
      level: Number(heading.tagName.slice(1)),
    };
  });
}

function getSnapshot(): TOCItem[] {
  const items = readHeadings();
  const key = items
    .map((item) => `${item.level}:${item.id}:${item.text}`)
    .join("|");

  if (key === cache.key) {
    return cache.items;
  }

  cache = { key, items: items.length > 0 ? items : EMPTY };

  return cache.items;
}

function getServerSnapshot(): TOCItem[] {
  return EMPTY;
}

function subscribe(onChange: () => void): () => void {
  const target = document.querySelector("main") ?? document.body;
  let frame = 0;

  const observer = new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(onChange);
  });

  observer.observe(target, { childList: true, subtree: true });

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function DocsTOC() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const activeId = useScrollSpy(items);

  if (items.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-[13px] font-medium text-foreground">On this page</h3>

      <nav className="mt-3" aria-label="Table of contents">
        <ul className="border-l border-line/80">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={activeId === item.id ? "location" : undefined}
                className={cn(
                  "-ml-0.5 block border-l-2 py-1 text-[13px] leading-5 transition-colors",
                  item.level <= 2 && "pl-3",
                  item.level === 3 && "pl-6",
                  item.level === 4 && "pl-9",
                  activeId === item.id
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-faint hover:text-foreground"
                )}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8">
        <h3 className="text-[13px] font-medium text-foreground">Contribute</h3>

        <ul className="mt-3 space-y-2">
          {contributeLinks.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[13px] text-faint transition-colors hover:text-foreground"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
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
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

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
