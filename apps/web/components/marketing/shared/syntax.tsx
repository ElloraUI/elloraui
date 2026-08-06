import type { ReactNode } from "react";

const KEYWORDS =
  "\\b(?:import|from|export|default|const|let|return|type|interface|extends|as|async|await|function|new|if|else|for|of|in|typeof|keyof|null|undefined|true|false)\\b";

const TOKENIZER = new RegExp(
  [
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",
    "(\"(?:[^\"\\\\\\n]|\\\\.)*\"|'[^'\\n]*'|`(?:[^`\\\\\\n]|\\\\.)*`)",
    `(${KEYWORDS})`,
    "(\\/?[A-Za-z_][\\w$]*(?=\\/?>))",
    "(\\b[A-Za-z_][\\w$]*)(?=\\()",
    "(\\b[A-Za-z_][\\w$]*\\b)",
  ].join("|"),
  "g"
);

export type TokenKind =
  | "comment"
  | "string"
  | "keyword"
  | "tag"
  | "fn"
  | "ident";

const STYLES: Record<TokenKind, string> = {
  comment: "text-neutral-600",
  string: "text-emerald-300",
  keyword: "text-neutral-500",
  tag: "text-neutral-100",
  fn: "text-neutral-300",
  ident: "text-zinc-200",
};

export function highlight(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  TOKENIZER.lastIndex = 0;

  while ((match = TOKENIZER.exec(code)) !== null) {
    if (match.index > cursor) {
      nodes.push(<span key={index++}>{code.slice(cursor, match.index)}</span>);
    }

    const [full] = match;
    const kind: TokenKind | null = match[1]
      ? "comment"
      : match[2]
        ? "string"
        : match[3]
          ? "keyword"
          : match[4]
            ? "tag"
            : match[5]
              ? "fn"
              : match[6]
                ? "ident"
                : null;

    if (kind) {
      nodes.push(
        <span key={index++} className={STYLES[kind]}>
          {full}
        </span>,
      );
    }

    cursor = match.index + full.length;
  }

  if (cursor < code.length) {
    nodes.push(<span key={index++}>{code.slice(cursor)}</span>);
  }

  return nodes;
}