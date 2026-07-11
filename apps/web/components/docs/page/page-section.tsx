import { ReactNode } from "react";

interface DocsPageSectionProps {
  title: string;
  children: ReactNode;
}

export function DocsPageSection({
  title,
  children,
}: DocsPageSectionProps) {
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-3xl font-semibold tracking-tight">
        {title}
      </h2>

      {children}
    </section>
  );
}