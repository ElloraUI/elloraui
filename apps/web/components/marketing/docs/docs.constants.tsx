import { useState } from "react";

import { cn } from "@/lib/cn";

export interface DocEntry {
  id: string;
  label: string;
  href: string;
  kind: "component" | "page";
  title: string;
  blurb: string;
  code: string;
  filename: string;
  preview: () => React.ReactNode;
  props: { name: string; type: string; description: string }[];
}

export const docGroups: { label: string; entries: DocEntry[] }[] = [
  {
    label: "Getting started",
    entries: [
      {
        id: "introduction",
        label: "Introduction",
        href: "/docs/getting-started/introduction",
        kind: "page",
        title: "Copy-and-own, from the start",
        blurb:
          "ElloraUI gives you components you can read, modify and ship. Nothing sits in a black-box package.",
        code: `import { Button } from "@/components/ui/button";

export default function Page() {
  return <Button variant="accent">Styled</Button>;
}`,
        filename: "app/page.tsx",
        preview: () => (
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 items-center rounded-xl bg-neutral-950 px-5 text-sm font-medium text-white">
              Copy
            </span>
            <span className="inline-flex h-10 items-center rounded-xl bg-orange-500 px-5 text-sm font-medium text-neutral-950">
              Own
            </span>
            <span className="inline-flex h-10 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-950">
              Ship
            </span>
          </div>
        ),
        props: [],
      },
      {
        id: "installation",
        label: "Installation",
        href: "/docs/getting-started/installation",
        kind: "page",
        title: "Two commands in",
        blurb: "Install the CLI, then add anything from the registry.",
        code: `npm install -g ellora
ellora init
ellora add button dialog toast`,
        filename: "terminal",
        preview: () => (
          <div className="w-full max-w-[240px] rounded-lg border border-neutral-100 bg-white p-4">
            <p className="text-xs text-neutral-400">ellora add</p>
            <p className="mt-2 font-mono text-sm text-neutral-950">
              button · dialog · toast
            </p>
            <p className="mt-3 text-xs font-medium text-emerald-600">
              ✓ 3 components added
            </p>
          </div>
        ),
        props: [],
      },
      {
        id: "cli",
        label: "CLI",
        href: "/docs/getting-started/cli",
        kind: "page",
        title: "The CLI knows the catalog",
        blurb:
          "Add, update and remove entries by name. The registry resolves versions and dependencies for you.",
        code: `ellora add card
ellora update button
ellora remove old-table
ellora info --json`,
        filename: "terminal",
        preview: () => (
          <div className="w-full max-w-[260px]">
            <div className="flex items-center justify-between border-b border-neutral-100 py-2 text-xs">
              <span className="text-neutral-400">card</span>
              <span className="font-mono text-neutral-600">added</span>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-100 py-2 text-xs">
              <span className="text-neutral-400">button</span>
              <span className="font-mono text-neutral-600">updated</span>
            </div>
            <div className="flex items-center justify-between py-2 text-xs">
              <span className="text-neutral-400">old-table</span>
              <span className="font-mono text-neutral-600">removed</span>
            </div>
          </div>
        ),
        props: [],
      },
    ],
  },
  {
    label: "Components",
    entries: [
      {
        id: "button",
        label: "Button",
        href: "/docs/components/button",
        kind: "component",
        title: "Button — five variants, no surprises",
        blurb:
          "A single component with a consistent API. Variants, sizes and icon support stay predictable across the whole system.",
        code: `<Button variant="primary" size="lg">
  Continue
</Button>

<Button variant="accent" size="sm" arrow>
  Try it free
</Button>`,
        filename: "components/button.tsx",
        preview: () => (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex h-11 items-center rounded-xl bg-neutral-950 px-6 text-sm font-medium text-white">
              Continue
            </span>
            <span className="inline-flex h-9 items-center rounded-lg bg-orange-500 px-4 text-sm font-medium text-neutral-950">
              Try it free
            </span>
          </div>
        ),
        props: [
          { name: "variant", type: '"primary" | "secondary" | "accent" | "inverse" | "ghost"', description: "Visual style of the button." },
          { name: "size", type: '"sm" | "md" | "lg"', description: "Height and padding scale." },
          { name: "icon", type: "ReactNode", description: "Leading or trailing icon." },
          { name: "loading", type: "boolean", description: "Shows a spinner and disables input." },
        ],
      },
      {
        id: "input",
        label: "Input",
        href: "/docs/components/input",
        kind: "component",
        title: "Input — accessible by default",
        blurb:
          "Labels, hints and errors always announce correctly. Focus is visible, and every state has a place in the tokens.",
        code: `<Input
  name="email"
  type="email"
  label="Email"
  placeholder="you@company.com"
/>`,
        filename: "input.tsx",
        preview: () => (
          <div className="flex w-full max-w-[240px] flex-col gap-2">
            <span className="text-sm font-medium text-neutral-900">Email</span>
            <input
              type="email"
              placeholder="you@company.com"
              className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-950 outline-none transition-colors focus:border-neutral-950"
              aria-label="Email"
            />
          </div>
        ),
        props: [
          { name: "label", type: "string", description: "Associates a visible label." },
          { name: "error", type: "string", description: "Sets invalid state and message." },
          { name: "prefix", type: "ReactNode", description: "Element rendered before input." },
          { name: "hint", type: "string", description: "Helper text under the field." },
        ],
      },
      {
        id: "card",
        label: "Card",
        href: "/docs/components/card",
        kind: "component",
        title: "Card — elevation with intent",
        blurb:
          "A surface for grouping content. Borders, radii and shadows come from design tokens, not one-off values.",
        filename: "card.tsx",
        code: `<Card>
  <CardHeader>Analytics</CardHeader>
  <CardBody>
    <Trend value={12.4} direction="up" />
  </CardBody>
</Card>`,
        preview: () => (
          <div className="w-full max-w-[220px] rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500">
                Analytics
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                +12.4%
              </span>
            </div>
            <div className="mt-4 flex h-6 items-end gap-1">
              {[40, 60, 45, 80, 70, 100, 90].map((height, index) => (
                <span
                  key={index}
                  style={{ height: `${height}%` }}
                  className={cn(
                    "flex-1 rounded-sm",
                    index === 5 ? "bg-orange-500" : "bg-neutral-200"
                  )}
                />
              ))}
            </div>
          </div>
        ),
        props: [
          { name: "variant", type: '"outline" | "elevated"', description: "Border or shadow surface." },
          { name: "padding", type: '"sm" | "md" | "lg"', description: "Internal scale." },
        ],
      },
    ],
  },
  {
    label: "Guides",
    entries: [
      {
        id: "theming",
        label: "Theming",
        href: "/docs/guides/theming",
        kind: "page",
        title: "A design system, not a theme file",
        blurb:
          "Every color, radius and shadow is a token. Swap the palette once and the whole system follows.",
        filename: "tokens.css",
        code: `--background: 40 33% 99%;
--foreground: 240 10% 4%;
--accent: 27 96% 52%;
--radius: 1rem;`,
        preview: () => (
          <div className="w-full max-w-[240px]">
            <div className="flex gap-2">
              {["#fcfcfb", "#09090b", "#f97316", "#0a0a0a", "#fafaf9"].map(
                (swatch, index) => (
                  <span
                    key={index}
                    className="h-8 flex-1 rounded-lg border border-neutral-200"
                    style={{ background: swatch }}
                  />
                )
              )}
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              Tokens →
            </p>
          </div>
        ),
        props: [],
      },
    ],
  },
];

export function useDocsState() {
  const [activeId, setActiveId] = useState("button");
  const [query, setQuery] = useState("");

  const flatEntries = docGroups.flatMap((group) => group.entries);
  const active =
    flatEntries.find((entry) => entry.id === activeId) ?? flatEntries[0];

  const normalized = query.trim().toLowerCase();

  const groups = normalized
    ? docGroups
        .map((group) => ({
          ...group,
          entries: group.entries.filter(
            (entry) =>
              entry.label.toLowerCase().includes(normalized) ||
              entry.title.toLowerCase().includes(normalized)
          ),
        }))
        .filter((group) => group.entries.length > 0)
    : docGroups;

  return {
    active,
    setActiveId,
    query,
    setQuery,
    groups,
    hasQuery: normalized.length > 0,
  };
}