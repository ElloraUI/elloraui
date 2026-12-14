/**
 * Blocks are composed sections, larger than a component and smaller than a
 * template. The site renders them live; the CLI ships the same source as
 * `registry:block` items.
 *
 * Keep this file free of React imports: `packages/cli/scripts/build-registry.ts`
 * reads it from Node to generate the registry payload.
 */

export type BlockCategory =
  | "Hero"
  | "Authentication"
  | "Settings"
  | "Data"
  | "Search";

export interface BlockEntry {
  /** Stable id, also the registry item name and docs anchor. */
  slug: string;
  name: string;
  description: string;
  category: BlockCategory;
  /** Release that first shipped the block. */
  addedIn: string;
  /** Search weight, higher first. */
  keywords: string[];
  /** Command shown in the block detail and docs. */
  command: string;
  /** Source path relative to `apps/web`. New blocks live as real files. */
  sourcePath?: string;
  /** Inline source for the original blocks that predate the registry. */
  code?: string;
}

export const blockCategoryOrder: BlockCategory[] = [
  "Hero",
  "Authentication",
  "Settings",
  "Data",
  "Search",
];

export function categorySlug(category: BlockCategory): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

const authCode = `import { Button, Checkbox, Input, Separator } from "@elloraui/ui";

export function SignInBlock() {
  return (
    <form className="w-full max-w-sm space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <Input id="email" type="email" placeholder="you@company.com" />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <Input id="password" type="password" placeholder="••••••••" />
      </div>

      <Checkbox defaultChecked>Remember this device</Checkbox>

      <Button className="w-full">Sign in</Button>

      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-faint">or</span>
        <Separator className="flex-1" />
      </div>

      <Button variant="outline" className="w-full">
        Continue with GitHub
      </Button>
    </form>
  );
}`;

const settingsCode = `import { Button, Input, Separator, Switch } from "@elloraui/ui";

export function SettingsBlock() {
  return (
    <div className="max-w-lg space-y-5">
      <div className="rounded-xl border border-line p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Product updates</p>
            <p className="text-xs text-muted">A short note when something ships.</p>
          </div>
          <Switch defaultChecked aria-label="Product updates" />
        </div>

        <Separator className="my-4" />

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Weekly digest</p>
            <p className="text-xs text-muted">A Monday summary of activity.</p>
          </div>
          <Switch aria-label="Weekly digest" />
        </div>
      </div>

      <div className="rounded-xl border border-line p-4">
        <label htmlFor="workspace" className="text-sm font-medium">
          Workspace name
        </label>
        <Input id="workspace" defaultValue="Atlas" className="mt-2" />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button>Save changes</Button>
      </div>
    </div>
  );
}`;

const statsCode = `import { ArrowUpRight } from "lucide-react";

const stats = [
  { label: "Monthly revenue", value: "$48,200", delta: "+12.4%" },
  { label: "Active users", value: "2,841", delta: "+3.1%" },
  { label: "Churn", value: "1.2%", delta: "-0.4%" },
];

export function StatsBlock() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-line p-4">
          <p className="text-xs text-faint">{stat.label}</p>
          <p className="mt-2 text-lg font-medium">{stat.value}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-success">
            <ArrowUpRight className="size-3" />
            {stat.delta}
          </p>
        </div>
      ))}
    </div>
  );
}`;

const searchCode = `import { Search } from "lucide-react";
import { Input } from "@elloraui/ui";

export function SearchBlock() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="flex items-center gap-2 rounded-lg border border-line px-3">
        <Search className="size-4 text-faint" />
        <Input
          placeholder="Search projects, people, docs…"
          className="border-0 bg-transparent px-0"
          aria-label="Search workspace"
        />
        <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">
          ⌘K
        </kbd>
      </div>
    </div>
  );
}`;

export const blocks: BlockEntry[] = [
  {
    slug: "hero-arch",
    name: "Arch hero",
    description:
      "Concentric arches draw themselves in, then breathe. A temple-quiet opening for considered products.",
    category: "Hero",
    addedIn: "0.3.0",
    keywords: ["hero", "arch", "temple", "svg", "stroke", "animated"],
    command: "pnpm dlx @elloraui/cli add hero-arch",
    sourcePath: "components/marketing/blocks/hero-arch.tsx",
  },
  {
    slug: "hero-beams",
    name: "Beam hero",
    description:
      "Thin beams travel down hairline columns at different speeds. Calm, technical and almost still.",
    category: "Hero",
    addedIn: "0.3.0",
    keywords: ["hero", "beams", "columns", "light", "technical"],
    command: "pnpm dlx @elloraui/cli add hero-beams",
    sourcePath: "components/marketing/blocks/hero-beams.tsx",
  },
  {
    slug: "hero-dot-field",
    name: "Dot field hero",
    description:
      "A dot grid that leans toward the pointer and settles back. The background responds; the message stays still.",
    category: "Hero",
    addedIn: "0.3.0",
    keywords: ["hero", "dots", "canvas", "pointer", "interactive"],
    command: "pnpm dlx @elloraui/cli add hero-dot-field",
    sourcePath: "components/marketing/blocks/hero-dot-field.tsx",
  },
  {
    slug: "hero-aurora",
    name: "Aurora hero",
    description:
      "A restrained field of light with film grain. Two shapes drift slowly enough to be felt, not seen.",
    category: "Hero",
    addedIn: "0.3.0",
    keywords: ["hero", "aurora", "gradient", "grain", "soft"],
    command: "pnpm dlx @elloraui/cli add hero-aurora",
    sourcePath: "components/marketing/blocks/hero-aurora.tsx",
  },
  {
    slug: "authentication",
    name: "Authentication",
    description:
      "A focused sign-in screen with validation-ready fields, a persistent session option and a clear primary action.",
    category: "Authentication",
    addedIn: "0.1.0",
    keywords: ["auth", "sign in", "login", "form"],
    command: "pnpm dlx @elloraui/cli add authentication",
    code: authCode,
  },
  {
    slug: "settings",
    name: "Workspace settings",
    description:
      "Toggles, fields and save actions arranged for a settings page, with a visible label and accessible name on every row.",
    category: "Settings",
    addedIn: "0.1.0",
    keywords: ["settings", "preferences", "switch", "form"],
    command: "pnpm dlx @elloraui/cli add settings",
    code: settingsCode,
  },
  {
    slug: "stats",
    name: "Metric row",
    description:
      "Three quiet stat cards for the top of a dashboard. Values are emphasized, labels recede and the delta carries meaning.",
    category: "Data",
    addedIn: "0.1.0",
    keywords: ["stats", "metrics", "dashboard", "data"],
    command: "pnpm dlx @elloraui/cli add stats",
    code: statsCode,
  },
  {
    slug: "search",
    name: "Command search",
    description:
      "A search field with a keyboard hint and a compact result list, matching the site-wide command menu.",
    category: "Search",
    addedIn: "0.1.0",
    keywords: ["search", "command", "keyboard", "input"],
    command: "pnpm dlx @elloraui/cli add search",
    code: searchCode,
  },
];

/** Registry items are generated for every block that has source. */
export const registryBlocks = blocks.filter(
  (block) => block.sourcePath || block.code
);
