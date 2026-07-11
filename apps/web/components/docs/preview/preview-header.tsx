import { PreviewHeaderProps } from "./preview.types";

export function PreviewHeader({
  title,
  description,
}: PreviewHeaderProps) {
  if (!title && !description) {
    return null;
  }

  return (
    <div className="border-b border-neutral-200 px-8 py-6">
      {title && (
        <h3 className="text-lg font-semibold tracking-tight text-neutral-950">
          {title}
        </h3>
      )}

      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-7 text-neutral-600">
          {description}
        </p>
      )}
    </div>
  );
}