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
      <h3 className="px-2.5 text-[12.5px] font-medium text-faint">
        {group.title}
      </h3>

      <div className="mt-2 space-y-px">
        {group.items.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-[30px] items-center justify-between gap-2 rounded-md px-2.5 text-[13.5px] leading-5 transition-colors",
                active
                  ? "bg-soft font-medium text-foreground"
                  : "text-muted hover:bg-soft/60 hover:text-foreground"
              )}
            >
              <span className="truncate">{item.title}</span>

              {item.badge && (
                <span className="shrink-0 rounded-full border border-line bg-surface px-1.5 py-px text-[10px] font-medium text-foreground">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
