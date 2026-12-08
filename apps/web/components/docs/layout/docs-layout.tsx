import type { ReactNode } from "react";

import { DocsTOC } from "./docs-toc";

interface DocsLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export function DocsLayout({ children, sidebar }: DocsLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] items-start gap-8 px-6 lg:px-8 xl:gap-12">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[232px] shrink-0 overflow-y-auto py-10 no-scrollbar lg:block">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto w-full max-w-[760px] py-10 md:px-6">
          {children}
        </main>
      </div>

      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[200px] shrink-0 overflow-y-auto py-10 no-scrollbar xl:block">
        <DocsTOC />
      </aside>
    </div>
  );
}
