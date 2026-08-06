import type { ReactNode } from "react";

import { Footer, Navbar } from "@/components/navigation";

import { DocsLayout } from "@/components/docs/layout/docs-layout";

interface DocsRouteLayoutProps {
  children: ReactNode;
}

export default function DocsRouteLayout({
  children,
}: DocsRouteLayoutProps) {
  return (
    <>
      <Navbar />

      <DocsLayout>{children}</DocsLayout>

      <Footer />
    </>
  );
}