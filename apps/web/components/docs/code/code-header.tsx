import { CopyButton } from "./copy-button";
import { Filename } from "./filename";

import type { CodeHeaderProps } from "./code.types";

export function CodeHeader({
  filename,
  language,
}: CodeHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
      {filename ? (
        <Filename filename={filename} />
      ) : (
        <span className="text-sm text-neutral-500">
          {language}
        </span>
      )}

      <CopyButton value="" />
    </div>
  );
}