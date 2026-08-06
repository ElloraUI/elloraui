import type { ReactNode } from "react";

import { DocsSidebar } from "./docs-sidebar";
import { DocsTOC } from "./docs-toc";

interface DocsLayoutProps {
  children: ReactNode;
}

export function DocsLayout({
  children,
}: DocsLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] px-6 lg:px-8">
      <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-[260px] shrink-0 overflow-y-auto border-r border-line py-12 pr-8 lg:block">
        <DocsSidebar />
      </aside>

      <main className="min-w-0 flex-1">
        <article className="mx-auto w-full max-w-[820px] py-12 md:px-8 lg:px-12">
          {children}
        </article>
      </main>

      <aside className="sticky top-20 hidden h-[calc(100vh-5rem)] w-[220px] shrink-0 overflow-y-auto border-l border-line py-12 pl-8 xl:block">
        <DocsTOC />
      </aside>
    </div>
  );
}