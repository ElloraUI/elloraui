import { PreviewHeaderProps } from "./preview.types";

export function PreviewHeader({
  title,
}: PreviewHeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-200 px-5">
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-red-400" />

        <span className="h-3 w-3 rounded-full bg-yellow-400" />

        <span className="h-3 w-3 rounded-full bg-green-400" />
      </div>

      <p className="absolute left-1/2 -translate-x-1/2 text-sm font-medium text-neutral-500">
        {title}
      </p>

      <div className="w-12" />
    </header>
  );
}