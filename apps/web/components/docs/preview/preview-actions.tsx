import { PreviewCopy } from "./preview-copy";
import { PreviewDevice } from "./preview-device";
import { PreviewExpand } from "./preview-expand";

export function PreviewActions() {
  return (
    <div className="flex items-center gap-3">
      <PreviewDevice />

      <div className="h-5 w-px bg-neutral-200" />

      <PreviewCopy />

      <PreviewExpand />
    </div>
  );
}