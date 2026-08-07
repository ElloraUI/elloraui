import type { ReactNode } from "react";

/** Extracts plain text from an MDX `pre` block child. */
export function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }

  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    if (props && "children" in props) {
      return extractText(props.children);
    }
  }

  return "";
}

/** Pulls the language out of `className="language-tsx"` when present. */
export function extractLanguage(node: ReactNode): string | undefined {
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as {
      props?: { className?: string; language?: string };
    }).props;

    if (props?.language) return props.language;

    if (props?.className) {
      const match = props.className.match(/language-(\w+)/);
      if (match) return match[1];
    }
  }

  return undefined;
}