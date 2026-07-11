import { PreviewToolbarProps } from "./preview.types";

export function PreviewToolbar({
  children,
}: PreviewToolbarProps) {
  return (
    <div className="flex items-center justify-end border-b border-neutral-200 bg-neutral-50 px-5 py-3">
      {children}
    </div>
  );
}