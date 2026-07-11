import { CodeHeader } from "./code-header";

import type { CodeBlockProps } from "./code.types";

export function CodeBlock({
  children,
  filename,
  language = "tsx",
}: CodeBlockProps) {
  const raw =
    typeof children === "string"
      ? children
      : "";

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-100">
      <CodeHeader
        filename={filename}
        language={language}
      />

      <pre className="overflow-x-auto p-6 text-sm leading-7">
        <code>{children}</code>
      </pre>
    </div>
  );
}