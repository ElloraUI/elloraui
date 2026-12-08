import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ComponentPreview } from "@/components/docs/mdx";
import { Container, Section } from "@/components/layout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Progress,
  Select,
  Switch,
  Tabs,
  Tooltip,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colors = [
  { token: "background", className: "bg-background" },
  { token: "foreground", className: "bg-foreground" },
  { token: "surface", className: "bg-surface" },
  { token: "raised", className: "bg-raised" },
  { token: "soft", className: "bg-soft" },
  { token: "soft-strong", className: "bg-soft-strong" },
  { token: "line", className: "bg-line" },
  { token: "line-strong", className: "bg-line-strong" },
  { token: "muted", className: "bg-muted" },
  { token: "faint", className: "bg-faint" },
  { token: "accent", className: "bg-accent" },
  { token: "code", className: "bg-code" },
] as const;

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background py-16">
      <Container>
        <p className="text-[13px] font-medium text-faint">Dev only</p>
        <h1 className="mt-2 text-display-lg font-semibold text-foreground">
          Design system
        </h1>
        <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.7] text-muted">
          Type scale, tokens and site primitives. Reference this page when
          building marketing sections so spacing and states stay consistent.
        </p>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Type scale</h2>
          <div className="mt-8 space-y-6">
            <p className="text-display-hero font-semibold">Display hero</p>
            <p className="text-display-xl font-semibold">Display XL</p>
            <p className="text-display-lg font-semibold">Display large</p>
            <p className="text-display-md font-semibold">Display medium</p>
            <p className="text-display-sm font-semibold">Display small</p>
            <p className="max-w-[60ch] text-[17px] leading-[1.7] text-muted">
              Body copy is 17px with a 1.7 line-height and is capped at 60
              characters per line. <strong className="font-semibold text-foreground">Bold keywords</strong>{" "}
              use the foreground colour.
            </p>
          </div>
        </Section>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Tokens</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {colors.map(({ token, className }) => (
              <div key={token} className="overflow-hidden rounded-lg border border-line">
                <div className={`h-16 ${className}`} />
                <p className="border-t border-line bg-surface px-2 py-1.5 font-mono text-[11px] text-muted">
                  {token}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Buttons</h2>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="glow" arrow>
              Glow
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="soft">Soft</Button>
            <Button variant="ghost">Ghost</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Section>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Badges & inputs</h2>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Badge>Neutral</Badge>
            <Badge variant="soft">Soft</Badge>
            <Badge variant="solid">Solid</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input placeholder="you@company.com" aria-label="Email" />
            <Select aria-label="Framework" defaultValue="next">
              <option value="next">Next.js</option>
              <option value="vite">Vite</option>
            </Select>
            <div className="flex items-center gap-3">
              <Switch checked aria-label="Enable notifications" />
              <Checkbox checked aria-label="Accept terms" />
              <Tooltip label="Tooltip label">
                <Button variant="outline" size="sm">
                  Hover me
                </Button>
              </Tooltip>
            </div>
          </div>
        </Section>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Preview tabs</h2>
          <ComponentPreview
            label="Preview tabs example"
            filename="example.tsx"
            code={`<Button variant="secondary">Secondary</Button>`}
          >
            <Button variant="secondary">Secondary</Button>
          </ComponentPreview>
        </Section>

        <Section spacing="md" className="border-t border-line">
          <h2 className="text-display-sm font-semibold">Surfaces</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Card title</CardTitle>
                <CardDescription>
                  A short supporting line that explains the card.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={64} aria-label="Example progress" />
              </CardContent>
            </Card>
            <Card className="p-6">
              <Tabs
                tabs={[
                  { value: "preview", label: "Preview" },
                  { value: "code", label: "Code" },
                ]}
              />
            </Card>
          </div>
        </Section>
      </Container>
    </main>
  );
}
