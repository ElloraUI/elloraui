import { PreviewActions } from "./preview-actions";
import { PreviewCanvas } from "./preview-canvas";
import { PreviewHeader } from "./preview-header";
import { PreviewToolbar } from "./preview-toolbar";
import { PreviewProps } from "./preview.types";

export function Preview({
  title,
  description,
  children,
}: PreviewProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <PreviewHeader
        title={title}
        description={description}
      />

      <PreviewToolbar>
        <PreviewActions />
      </PreviewToolbar>

      <PreviewCanvas>
        {children}
      </PreviewCanvas>
    </section>
  );
}