import type { Highlighter } from "shiki";
import { createHighlighter } from "shiki";

import { darkCodeTheme, lightCodeTheme } from "@/lib/code-theme";

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      langs: [
        "tsx",
        "ts",
        "jsx",
        "js",
        "bash",
        "sh",
        "css",
        "json",
        "html",
        "mdx",
        "md",
      ],
      themes: [lightCodeTheme, darkCodeTheme],
    });
  }

  return highlighterPromise;
}

export interface HighlightedCode {
  html: string;
  raw: string;
  language: string;
}

export async function highlightCode(
  code: string,
  language = "tsx"
): Promise<HighlightedCode> {
  const highlighter = await getHighlighter();

  const lang = highlighter.getLoadedLanguages().includes(language as never)
    ? (language as never)
    : ("tsx" as never);

  const html = highlighter.codeToHtml(code, {
    lang,
    themes: {
      light: lightCodeTheme,
      dark: darkCodeTheme,
    },
    defaultColor: false,
  });

  return {
    html,
    raw: code,
    language: String(lang),
  };
}