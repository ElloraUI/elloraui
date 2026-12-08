"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

function titleCase(value: string): string {
  return value
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

export function DocsBreadcrumb() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean).slice(1);

  const breadcrumbs = [
    { title: "Docs", href: "/docs" },
    ...segments.map((segment, index) => ({
      title: titleCase(segment),
      href:
        segment === "components"
          ? "/components"
          : "/docs/" + segments.slice(0, index + 1).join("/"),
    })),
  ];

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-[13px] text-faint"
    >
      {breadcrumbs.map((item, index) => {
        const current = index === breadcrumbs.length - 1;

        return (
          <div key={item.href} className="flex items-center gap-1.5">
            {index > 0 && (
              <ChevronRight
                className="h-3.5 w-3.5 text-line-strong"
                aria-hidden="true"
              />
            )}

            {current ? (
              <span className="font-medium text-foreground">{item.title}</span>
            ) : (
              <Link
                href={item.href}
                className="transition-colors hover:text-foreground"
              >
                {item.title}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
