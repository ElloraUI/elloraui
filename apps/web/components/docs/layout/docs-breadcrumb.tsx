"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

export function DocsBreadcrumb() {
  const pathname = usePathname();

  const segments = pathname
    .split("/")
    .filter(Boolean)
    .slice(1);

  const breadcrumbs = [
    {
      title: "Docs",
      href: "/docs",
    },
    ...segments.map((segment, index) => ({
      title:
        segment.charAt(0).toUpperCase() +
        segment.slice(1).replace(/-/g, " "),
      href: "/docs/" + segments.slice(0, index + 1).join("/"),
    })),
  ];

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-2 text-sm text-faint"
    >
      {breadcrumbs.map((item, index) => (
        <div
          key={item.href}
          className="flex items-center gap-2"
        >
          {index > 0 && (
            <ChevronRight className="h-3.5 w-3.5 text-line-strong" />
          )}

          {index === breadcrumbs.length - 1 ? (
            <span className="font-medium text-foreground">
              {item.title}
            </span>
          ) : (
            <Link
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.title}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}