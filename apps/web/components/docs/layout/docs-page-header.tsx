import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";

import { CopyPageButton } from "./copy-page-button";

export interface DocsNavLink {
  title: string;
  href: string;
}

interface DocsPageHeaderProps {
  title: string;
  description?: string;
  previous?: DocsNavLink;
  next?: DocsNavLink;
}

const arrowClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-foreground transition-colors";

function NavArrow({
  link,
  direction,
}: {
  link?: DocsNavLink;
  direction: "previous" | "next";
}) {
  const Icon = direction === "previous" ? ArrowLeft : ArrowRight;
  const label = direction === "previous" ? "Previous page" : "Next page";

  if (!link) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={cn(arrowClass, "cursor-not-allowed opacity-40")}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }

  return (
    <Link
      href={link.href}
      aria-label={`${label}: ${link.title}`}
      className={cn(arrowClass, "hover:bg-soft")}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

export function DocsPageHeader({
  title,
  description,
  previous,
  next,
}: DocsPageHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="min-w-0 text-display-md font-semibold text-foreground">
          {title}
        </h1>

        <div className="flex shrink-0 items-center gap-2 pt-1.5">
          <CopyPageButton />
          <NavArrow link={previous} direction="previous" />
          <NavArrow link={next} direction="next" />
        </div>
      </div>

      {description && (
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted md:text-lg">
          {description}
        </p>
      )}
    </header>
  );
}
