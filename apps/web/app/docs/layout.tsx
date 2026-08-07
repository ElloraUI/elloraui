import type { ReactNode } from "react";

import { DocsLayout } from "@/components/docs/layout/docs-layout";
import { DocsSidebar } from "@/components/docs/layout/docs-sidebar";
import { Footer, Navbar } from "@/components/navigation";

interface DocsRouteLayoutProps {
  children: ReactNode;
}

export default function DocsRouteLayout({
  children,
}: DocsRouteLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <div className="flex-1 pt-16">
        <DocsLayout sidebar={<DocsSidebar />}>{children}</DocsLayout>
      </div>

      <Footer />
    </div>
  );
}