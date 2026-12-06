import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout";
import { CodePane } from "@/components/marketing/shared";
import {
  AuthPreview,
  SearchBlockPreview,
  SettingsPreview,
  StatsBlockPreview,
} from "@/components/marketing/templates/previews";
import { Footer, Navbar } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Blocks",
  description:
    "Composed interface patterns built with ElloraUI components — authentication, settings, stats and search.",
};

interface BlockSectionProps {
  id: string;
  index: string;
  title: string;
  description: string;
  components: { label: string; href: string }[];
  code: string;
  filename: string;
  children: React.ReactNode;
  reversed?: boolean;
}

function BlockSection({
  id,
  index,
  title,
  description,
  components,
  code,
  filename,
  children,
  reversed,
}: BlockSectionProps) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-16 lg:py-20">
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <div
          className={
            reversed
              ? "lg:order-2 lg:col-span-7"
              : "lg:order-1 lg:col-span-7"
          }
        >
          <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(10,10,11,0.04),0_24px_64px_-48px_rgba(10,10,11,0.2)]">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                Preview
              </span>
              <span className="font-mono text-[10px] text-faint">
                {filename}
              </span>
            </div>
            <div className="pointer-events-none">{children}</div>
          </div>
        </div>

        <div
          className={
            reversed
              ? "lg:order-1 lg:col-span-5"
              : "lg:order-2 lg:col-span-5"
          }
        >
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-faint">{index}</span>
            <span className="h-px w-8 bg-line-strong" />
          </div>

          <h2 className="mt-5 text-display-sm font-medium tracking-[-0.03em] text-foreground">
            {title}
          </h2>

          <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
            {description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {components.map((component) => (
              <Link
                key={component.href}
                href={component.href}
                className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
              >
                {component.label}
              </Link>
            ))}
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-line bg-code text-code-foreground">
            <CodePane
              title={filename}
              code={code}
              bodyClassName="max-h-[300px] overflow-y-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const authCode = `import { Button, Checkbox, Input, Separator } from "@/components/ui";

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

const settingsCode = `import { Button, Input, Separator, Switch } from "@/components/ui";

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
import { Input } from "@/components/ui";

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

export default function BlocksPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                <span className="h-px w-8 bg-line-strong" />
                Blocks
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                The patterns you build{" "}
                <span className="italic">twice.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
                Composed interface sections built from the same primitives as
                the rest of the registry. Copy the composition, then make it
                yours.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  { label: "Authentication", href: "#authentication" },
                  { label: "Settings", href: "#settings" },
                  { label: "Stats", href: "#stats" },
                  { label: "Search", href: "#search" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <Container size="xl">
          <BlockSection
            id="authentication"
            index="01"
            title="Authentication"
            description="A focused sign-in screen with validation-ready fields, a persistent session option and a clear primary action. The layout leaves room for an onboarding panel on the left."
            filename="blocks/authentication.tsx"
            components={[
              { label: "Button", href: "/docs/components/button" },
              { label: "Input", href: "/docs/components/input" },
              { label: "Checkbox", href: "/docs/components/checkbox" },
              { label: "Separator", href: "/docs/components/separator" },
            ]}
            code={authCode}
          >
            <AuthPreview />
          </BlockSection>

          <BlockSection
            reversed
            id="settings"
            index="02"
            title="Workspace settings"
            description="Toggles, fields and save actions arranged for a settings page. Every row has a visible label and an accessible name, so the block works with a keyboard and a screen reader."
            filename="blocks/settings.tsx"
            components={[
              { label: "Switch", href: "/docs/components/switch" },
              { label: "Input", href: "/docs/components/input" },
              { label: "Separator", href: "/docs/components/separator" },
              { label: "Button", href: "/docs/components/button" },
            ]}
            code={settingsCode}
          >
            <SettingsPreview />
          </BlockSection>

          <BlockSection
            id="stats"
            index="03"
            title="Metric row"
            description="Three quiet stat cards for the top of a dashboard. Values are emphasized, labels recede, and the delta is the only place color carries meaning."
            filename="blocks/stats.tsx"
            components={[
              { label: "Card", href: "/docs/components/card" },
              { label: "Badge", href: "/docs/components/badge" },
            ]}
            code={statsCode}
          >
            <StatsBlockPreview />
          </BlockSection>

          <BlockSection
            reversed
            id="search"
            index="04"
            title="Command search"
            description="A search field with a keyboard hint and a compact result list. The same pattern powers the site-wide command menu in the navigation."
            filename="blocks/search.tsx"
            components={[
              { label: "Input", href: "/docs/components/input" },
              { label: "Separator", href: "/docs/components/separator" },
            ]}
            code={searchCode}
          >
            <SearchBlockPreview />
          </BlockSection>
        </Container>
      </main>
      <Footer />
    </>
  );
}
