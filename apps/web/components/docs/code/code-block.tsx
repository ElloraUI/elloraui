import type { ReactNode } from "react";

import { highlightCode } from "@/lib/highlight";

import { CodeCopyButton } from "./copy-button";
import { extractLanguage, extractText } from "./extract";

interface CodeBlockProps {
  children: ReactNode;
  filename?: string;
  language?: string;
  title?: string;
}

/**
 * Renders an MDX fenced code block with monochrome Shiki highlighting
 * and a copy-to-clipboard action.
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

  return (
    <figure className="group/code relative my-6 overflow-hidden rounded-xl border border-line bg-code shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3 font-mono text-xs text-code-foreground/50">
          {filename && (
            <span className="truncate text-code-foreground/80">
              {filename}
            </span>
          )}

          {title && <span className="truncate">{title}</span>}

          {!filename && !title && (
            <span>{resolvedLanguage}</span>
          )}
        </div>

        <CodeCopyButton value={raw} label="" />
      </div>

      <div className="overflow-x-auto p-4 text-[13.5px] leading-6">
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