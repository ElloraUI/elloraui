import type { ReactNode } from "react";

import { DocsHeader } from "./docs-header";
import { DocsSidebar } from "./docs-sidebar";
import { DocsTOC } from "./docs-toc";

interface DocsLayoutProps {
  children: ReactNode;
}

export function DocsLayout({
  children,
}: DocsLayoutProps) {
  return (
    <div className="min-h-screen bg-white">
      <DocsHeader />

      <div className="mx-auto flex max-w-[1700px]">
        <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-72 shrink-0 overflow-y-auto bg-neutral-50/70 px-6 py-10 lg:block">
          <DocsSidebar />
        </aside>

        <main className="min-h-[calc(100vh-72px)] flex-1 px-8 py-12 xl:px-16">
          <article className="mx-auto max-w-4xl">
            {children}
          </article>
        </main>

        <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-64 shrink-0 overflow-y-auto bg-neutral-50/40 px-6 py-12 2xl:block">
          <DocsTOC />
        </aside>
      </div>
    </div>
  );
}