import type { ReactNode } from "react";
import { FileCode2 } from "lucide-react";

import { highlightCode } from "@/lib/highlight";

import { CodeCopyButton } from "./code-copy-button";
import { extractLanguage, extractText } from "./extract";

interface CodeBlockProps {
  children: ReactNode;
  filename?: string;
  language?: string;
  title?: string;
}

/**
 * Renders an MDX fenced code block with colored Shiki highlighting, a
 * filename header and a copy-to-clipboard action.
 */
export async function CodeBlock({
  children,
  filename,
  language,
  title,
}: CodeBlockProps) {
  const raw = extractText(children).trimEnd();
  const inferred = language ?? extractLanguage(children);

  const { html, language: resolvedLanguage } = await highlightCode(
    raw,
    inferred ?? "tsx"
  );

  const headerLabel =
    filename ?? title ?? resolvedLanguage.toUpperCase();

  return (
    <figure className="group/code relative my-6 overflow-hidden rounded-xl border border-line bg-code shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-code-foreground/50">
          <FileCode2
            className="h-3.5 w-3.5 shrink-0 text-code-foreground/40"
            aria-hidden="true"
          />
          <span className="truncate text-code-foreground/75">
            {headerLabel}
          </span>
        </div>

        <CodeCopyButton value={raw} />
      </div>

      <div className="overflow-x-auto p-4 text-[13px] leading-6 sm:text-[13.5px]">
        <div
          className="shiki"
          dangerouslySetInnerHTML={{ __html: html }}
          aria-label={filename ?? `Code example — ${resolvedLanguage}`}
          role="region"
        />
      </div>
    </figure>
  );
}
