import { ReactNode } from "react";

interface DocsPageProps {
  children: ReactNode;
}

export function DocsPage({
  children,
}: DocsPageProps) {
  return (
    <article className="mx-auto max-w-5xl py-12">
      {children}
    </article>
  );
}