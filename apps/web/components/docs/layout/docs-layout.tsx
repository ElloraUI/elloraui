import type { ReactNode } from "react";

import { DocsTOC } from "./docs-toc";

interface DocsLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export function DocsLayout({ children, sidebar }: DocsLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] items-start gap-12 px-6 lg:px-8">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[250px] shrink-0 overflow-y-auto border-r border-line py-10 pr-8 no-scrollbar lg:block">
        {sidebar}
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto w-full max-w-[780px] py-10 md:px-6">
          {children}
        </main>
      </div>

      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[210px] shrink-0 overflow-y-auto border-l border-line py-10 pl-8 no-scrollbar 2xl:block">
        <DocsTOC />
      </aside>
    </div>
  );
}