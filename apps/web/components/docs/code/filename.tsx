import { FileText } from "lucide-react";

import type { FilenameProps } from "./code.types";

export function Filename({
  filename,
}: FilenameProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-neutral-500">
      <FileText className="h-4 w-4" />

      <span>{filename}</span>
    </div>
  );
}