import { PreviewToolbarProps } from "./preview.types";

export function PreviewToolbar({
  children,
}: PreviewToolbarProps) {
  return (
    <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-6 py-3">
      <span className="text-sm font-medium text-neutral-500">
        Live Preview
      </span>

      {children}
    </div>
  );
}