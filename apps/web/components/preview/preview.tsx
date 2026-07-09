import { cn } from "@/lib/cn";

import { PREVIEW } from "./preview.constants";
import { PreviewCanvas } from "./preview-canvas";
import { PreviewHeader } from "./preview-header";
import { PreviewProps } from "./preview.types";

export function Preview({
  title,
  children,
  className,
}: PreviewProps) {
  return (
    <div
      className={cn(
        PREVIEW.WIDTH,
        PREVIEW.HEIGHT,
        PREVIEW.BORDER,
        PREVIEW.RADIUS,
        PREVIEW.BACKGROUND,
        "overflow-hidden shadow-sm",
        className,
      )}
    >
      <PreviewHeader title={title} />

      <PreviewCanvas>{children}</PreviewCanvas>
    </div>
  );
}