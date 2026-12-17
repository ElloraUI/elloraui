import { ArrowUpRight, Star } from "lucide-react";
import Link from "next/link";

import { CopyCommand } from "./copy-command";

const GITHUB_URL = "https://github.com/shivamx64/elloraui";
const CLI_DOCS_URL = "/docs/getting-started/cli";
const EXAMPLE_COMMAND = "pnpm dlx @elloraui/cli add button";

export function CatalogRail() {
  return (
    <div className="border border-line bg-surface p-4">
      <h2 className="text-sm font-medium text-foreground">
        Add your first component
      </h2>

      <p className="mt-1 text-xs leading-5 text-muted">
        The CLI copies the source into your project and resolves its
        dependencies.
      </p>

      <pre className="mt-3 whitespace-pre-wrap break-all border border-line bg-soft px-2.5 py-2 font-mono text-[10px] leading-5 text-foreground">
        <code>{EXAMPLE_COMMAND}</code>
      </pre>

      <CopyCommand command={EXAMPLE_COMMAND} />

      <div className="mt-4 flex flex-col border-t border-line pt-2">
        <Link
          href={CLI_DOCS_URL}
          className="catalog-row catalog-pressable -mx-2 flex min-h-11 items-center justify-between gap-2 px-2 text-xs font-medium text-foreground hover:bg-soft/50 active:bg-soft-strong"
        >
          Read the CLI docs
          <ArrowUpRight
            aria-hidden="true"
            className="catalog-row-arrow size-3.5 text-muted"
          />
        </Link>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="catalog-row catalog-pressable -mx-2 flex min-h-11 items-center justify-between gap-2 px-2 text-xs font-medium text-foreground hover:bg-soft/50 active:bg-soft-strong"
        >
          <span className="flex items-center gap-2">
            <Star aria-hidden="true" className="size-3.5 text-muted" />
            Star on GitHub
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="catalog-row-arrow size-3.5 text-muted"
          />
        </a>
      </div>
    </div>
  );
}
