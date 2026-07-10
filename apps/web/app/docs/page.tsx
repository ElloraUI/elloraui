import Link from "next/link";

import { DocsBreadcrumb } from "@/components/docs/layout/docs-breadcrumb";

const quickLinks = [
  {
    title: "Installation",
    description: "Get ElloraUI running in your project.",
    href: "/docs/installation",
  },
  {
    title: "CLI",
    description: "Generate components using the CLI.",
    href: "/docs/cli",
  },
  {
    title: "Components",
    description: "Browse all available components.",
    href: "/docs/components/button",
  },
];

export default function DocsPage() {
  return (
    <div className="space-y-16">
      <DocsBreadcrumb />

      <section className="space-y-6">
        <span className="text-sm font-semibold uppercase tracking-[0.22em] text-neutral-500">
          Documentation
        </span>

        <h1 className="max-w-4xl text-5xl font-bold tracking-tight">
          Build elegant interfaces without reinventing every component.
        </h1>

        <p className="max-w-3xl text-lg leading-8 text-neutral-600">
          ElloraUI is a modern component library built with React,
          TypeScript and Tailwind CSS. Copy components into your own
          codebase, customize everything and ship production-ready
          interfaces faster.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:-translate-y-1 hover:border-black"
          >
            <h3 className="text-lg font-semibold">
              {link.title}
            </h3>

            <p className="mt-3 text-sm leading-7 text-neutral-600">
              {link.description}
            </p>

            <span className="mt-6 inline-flex text-sm font-medium">
              Learn more →
            </span>
          </Link>
        ))}
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-semibold">
          Philosophy
        </h2>

        <div className="space-y-5 text-[17px] leading-8 text-neutral-700">
          <p>
            Every ElloraUI component is designed to be copied directly
            into your project rather than hidden behind a package API.
            You own the code and can customize every detail.
          </p>

          <p>
            The library emphasizes accessibility, readable source code,
            consistent APIs and excellent developer experience.
          </p>
        </div>
      </section>
    </div>
  );
}