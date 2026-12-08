import type { ReactNode } from "react";

import { ChevronDown } from "lucide-react";

import { DocsTOC } from "./docs-toc";

interface DocsLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export function DocsLayout({ children, sidebar }: DocsLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] items-start gap-8 px-6 lg:px-8 xl:gap-10">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[232px] shrink-0 overflow-y-auto py-10 no-scrollbar lg:block">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">
        <details className="group mx-auto w-full max-w-[760px] border-b border-line py-4 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] font-medium text-foreground [&::-webkit-details-marker]:hidden">
            Browse docs
            <ChevronDown
              className="h-4 w-4 text-faint transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="mt-4 max-h-[60vh] overflow-y-auto pb-2 no-scrollbar">
            {sidebar}
          </div>
        </details>

        <main className="mx-auto w-full max-w-[760px] py-10">
          {children}
        </main>
      </div>

      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[200px] shrink-0 overflow-y-auto py-10 no-scrollbar xl:block">
        <DocsTOC />
      </aside>
    </div>
  );
}
