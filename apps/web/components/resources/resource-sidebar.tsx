"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";
import type { ResourceSidebarGroup } from "@/lib/resources";

interface ResourceSidebarProps {
  groups: ResourceSidebarGroup[];
}

export function ResourceSidebar({ groups }: ResourceSidebarProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Resources library" className="space-y-6">
      {groups.map((group) => (
        <section key={group.id}>
          <h3>
            <Link
              href={group.href}
              className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-faint transition-colors duration-fast ease-out hover:bg-soft/60 hover:text-foreground lg:min-h-9"
            >
              {group.title}
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </h3>

          <ul className="mt-0.5 space-y-px">
            {group.items.map((item) => {
              const active = pathname === item.url;

              return (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-lg px-2.5 py-2 text-[13px] leading-5 transition-colors duration-fast ease-out lg:min-h-9",
                      active
                        ? "bg-soft font-medium text-foreground"
                        : "text-muted hover:bg-soft/60 hover:text-foreground"
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
