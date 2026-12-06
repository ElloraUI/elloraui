import { useState, type ReactNode } from "react";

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
  preview: () => ReactNode;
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
        title: "Package or source, your call",
        blurb:
          "Install @elloraui/ui as a dependency, or copy the same components into your repository and edit them freely.",
        code: `import { Button } from "@elloraui/ui";

export default function Page() {
  return <Button variant="secondary">Styled</Button>;
}`,
        filename: "app/page.tsx",
        preview: () => (
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 items-center rounded-lg bg-foreground px-5 text-sm font-medium text-background">
              Copy
            </span>
            <span className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm font-medium text-foreground">
              Own
            </span>
            <span className="inline-flex h-10 items-center rounded-lg border border-line px-5 text-sm font-medium text-muted">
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
        blurb: "Install the package, or add anything from the registry with the CLI.",
        code: `pnpm add @elloraui/ui

# or copy the source
pnpm dlx @elloraui/cli add button dialog toast`,
        filename: "terminal",
        preview: () => (
          <div className="w-full max-w-[240px] rounded-lg border border-line bg-surface p-4">
            <p className="text-xs text-faint">ellora add</p>
            <p className="mt-2 font-mono text-sm text-foreground">
              button · dialog · toast
            </p>
            <p className="mt-3 text-xs font-medium text-success">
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
          "Add, list and remove entries by name. The registry resolves local helpers and npm dependencies for you.",
        code: `pnpm dlx @elloraui/cli add card
pnpm dlx @elloraui/cli list
pnpm dlx @elloraui/cli remove table`,
        filename: "terminal",
        preview: () => (
          <div className="w-full max-w-[260px]">
            <div className="flex items-center justify-between border-b border-line py-2 text-xs">
              <span className="text-faint">card</span>
              <span className="font-mono text-muted">added</span>
            </div>
            <div className="flex items-center justify-between border-b border-line py-2 text-xs">
              <span className="text-faint">button</span>
              <span className="font-mono text-muted">installed</span>
            </div>
            <div className="flex items-center justify-between py-2 text-xs">
              <span className="text-faint">table</span>
              <span className="font-mono text-muted">removed</span>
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
        title: "Button — seven variants, no surprises",
        blurb:
          "A single component with a consistent API. Variants, sizes and loading states stay predictable across the whole system.",
        code: `<Button variant="primary" size="lg">
  Continue
</Button>

<Button variant="ghost" size="sm">
  Try it free
</Button>`,
        filename: "components/button.tsx",
        preview: () => (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex h-11 items-center rounded-lg bg-foreground px-6 text-sm font-medium text-background">
              Continue
            </span>
            <span className="inline-flex h-9 items-center rounded-md border border-line px-4 text-sm font-medium text-muted">
              Try it free
            </span>
          </div>
        ),
        props: [
          { name: "variant", type: '"primary" | "secondary" | "soft" | "outline" | "ghost" | "inverse" | "danger"', description: "Visual style of the button." },
          { name: "size", type: '"xs" | "sm" | "md" | "lg" | "icon"', description: "Height and padding scale." },
          { name: "loading", type: "boolean", description: "Shows a spinner, disables input and announces the label." },
          { name: "asChild", type: "boolean", description: "Renders the child element as the button." },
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
        code: `<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input
    id="email"
    name="email"
    type="email"
    placeholder="you@company.com"
  />
</div>`,
        filename: "input.tsx",
        preview: () => (
          <div className="flex w-full max-w-[240px] flex-col gap-2">
            <span className="text-sm font-medium text-foreground">Email</span>
            <input
              type="email"
              placeholder="you@company.com"
              className="h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-foreground"
              aria-label="Email"
            />
          </div>
        ),
        props: [
          { name: "size", type: '"sm" | "md" | "lg"', description: "Height and padding scale." },
          { name: "invalid", type: "boolean", description: "Danger border and inferred aria-invalid." },
          { name: "leadingIcon", type: "ReactNode", description: "Icon rendered inside the field." },
          { name: "trailingIcon", type: "ReactNode", description: "Icon rendered after the text." },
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
  <CardHeader>
    <div>
      <CardTitle>Analytics</CardTitle>
      <CardDescription>Last 30 days</CardDescription>
    </div>
    <Badge variant="soft">+12.4%</Badge>
  </CardHeader>
  <CardBody>…</CardBody>
</Card>`,
        preview: () => (
          <div className="w-full max-w-[220px] rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">
                Analytics
              </span>
              <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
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
                    index === 5 ? "bg-foreground" : "bg-line-strong"
                  )}
                />
              ))}
            </div>
          </div>
        ),
        props: [
          { name: "variant", type: '"static" | "interactive"', description: "Plain surface or hover/focus treatment." },
          { name: "padding", type: '"none" | "sm" | "md" | "lg"', description: "Internal padding scale." },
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
        code: `:root {
  --background: #ffffff;
  --foreground: #0a0a0b;
  --line: #e9e9eb;
  --radius-lg: 0.875rem;
}`,
        preview: () => (
          <div className="w-full max-w-[240px]">
            <div className="flex gap-2">
              {["#ffffff", "#0f0f11", "#ebebed", "#f6f6f7", "#5c5c63"].map(
                (swatch, index) => (
                  <span
                    key={index}
                    className="h-8 flex-1 rounded-md border border-line"
                    style={{ background: swatch }}
                  />
                )
              )}
            </div>
            <p className="mt-3 text-xs text-muted">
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