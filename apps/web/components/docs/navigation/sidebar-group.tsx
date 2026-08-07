"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import type { SidebarGroup as SidebarGroupType } from "@/lib/sidebar";

interface SidebarGroupProps {
  group: SidebarGroupType;
}

export function SidebarGroup({ group }: SidebarGroupProps) {
  const pathname = usePathname();

  return (
    <section>
      <h3 className="px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
        {group.title}
      </h3>

      <div className="mt-3 space-y-px">
        {group.items.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm leading-5 transition-colors",
                active
                  ? "bg-soft font-medium text-foreground"
                  : "text-muted hover:bg-soft/60 hover:text-foreground"
              )}
            >
              {item.title}
            </Link>
          );
        })}
      </div>
    </section>
  );
}