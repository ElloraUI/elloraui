import type { TerminalProps } from "./code.types";

export function Terminal({
  children,
  title = "Terminal",
}: TerminalProps) {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-100">
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />

          <span className="h-3 w-3 rounded-full bg-yellow-500" />

          <span className="h-3 w-3 rounded-full bg-green-500" />
        </div>

        <span className="text-xs text-neutral-500">
          {title}
        </span>
      </div>

      <pre className="overflow-x-auto p-6 text-sm leading-7">
        <code>{children}</code>
      </pre>
    </div>
  );
}