"use client";

import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  Input,
  Progress,
  Separator,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elloraui/ui";

import { ArrowUpRight, Check, Mail, Search } from "lucide-react";

const navItems = ["Overview", "Analytics", "Reports", "Customers", "Invoices", "Settings"];

const activity = [
  { name: "Ava Carter", initials: "AC", action: "deployed v2.4", time: "2m" },
  { name: "Ryan Okafor", initials: "RO", action: "updated billing", time: "18m" },
  { name: "Mara Lee", initials: "ML", action: "invited 3 members", time: "1h" },
];

const rows = [
  { name: "Aurora", status: "Active", usage: "8.2 GB" },
  { name: "Halcyon", status: "Active", usage: "4.1 GB" },
  { name: "Nova", status: "Paused", usage: "1.9 GB" },
];

export function DashboardPreview() {
  return (
    <div className="grid h-full min-h-[440px] grid-cols-1 bg-background sm:grid-cols-[180px_1fr]">
      <aside className="hidden flex-col border-r border-line bg-soft/60 p-4 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-1">
          <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-[10px] font-semibold text-background">
            A
          </span>
          <span className="text-sm font-medium tracking-tight text-foreground">
            Atlas
          </span>
        </div>

        <nav aria-label="Template preview" className="flex flex-col gap-0.5">
          {navItems.map((item) => (
            <span
              key={item}
              className={
                item === "Overview"
                  ? "rounded-md bg-surface px-2.5 py-1.5 text-[12px] font-medium text-foreground shadow-xs"
                  : "rounded-md px-2.5 py-1.5 text-[12px] text-muted"
              }
            >
              {item}
            </span>
          ))}
        </nav>

        <div className="mt-auto rounded-lg border border-line bg-surface p-3">
          <p className="text-[11px] font-medium text-foreground">On the free plan</p>
          <p className="mt-0.5 text-[10px] leading-4 text-muted">
            3 of 5 projects used.
          </p>
          <Progress value={60} size="sm" className="mt-2" aria-label="Projects used" />
        </div>
      </aside>

      <div className="min-w-0 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium tracking-tight text-foreground">
              Overview
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Last 30 days · Updated a moment ago
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ButtonGroup label="Date range" attached className="hidden sm:inline-flex">
              <Button size="xs" variant="outline">
                7d
              </Button>
              <Button size="xs" variant="soft">
                30d
              </Button>
              <Button size="xs" variant="outline">
                90d
              </Button>
            </ButtonGroup>
            <Button size="xs">Export</Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {[
            { label: "Revenue", value: "$128.4k", delta: "+12.4%" },
            { label: "Active users", value: "8,912", delta: "+3.1%" },
            { label: "Conversion", value: "4.82%", delta: "+0.4%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-line bg-surface p-3"
            >
              <p className="text-[10px] text-faint">{stat.label}</p>
              <p className="mt-1 text-sm font-medium tracking-tight text-foreground sm:text-base">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-success">
                {stat.delta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-2.5 rounded-lg border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-foreground">
              Revenue
            </span>
            <Badge variant="soft" size="sm" dot>
              Live
            </Badge>
          </div>

          <svg
            viewBox="0 0 640 140"
            className="h-32 w-full"
            role="img"
            aria-label="Revenue chart trending upward"
          >
            <defs>
              <linearGradient id="template-area" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  style={{
                    stopColor: "var(--color-foreground)",
                    stopOpacity: 0.18,
                  }}
                />
                <stop
                  offset="100%"
                  style={{
                    stopColor: "var(--color-foreground)",
                    stopOpacity: 0,
                  }}
                />
              </linearGradient>
            </defs>

            {[30, 60, 90, 120].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="640"
                y2={y}
                style={{ stroke: "var(--color-line)" }}
                strokeWidth="1"
              />
            ))}

            <path
              d="M0 112 C45 106 60 92 100 96 C140 100 155 70 195 74 C235 78 255 90 290 76 C325 62 340 40 380 46 C420 52 435 58 470 42 C505 26 525 32 565 22 C590 16 615 12 640 14 L640 140 L0 140 Z"
              fill="url(#template-area)"
            />

            <path
              d="M0 112 C45 106 60 90 100 94 C140 96 155 66 195 72 C235 74 255 86 290 72 C325 60 340 36 380 42 C420 46 435 54 470 40 C505 24 525 30 565 20 C590 16 615 11 640 12"
              fill="none"
              style={{ stroke: "var(--color-foreground)" }}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="mt-2.5 grid gap-2.5 lg:grid-cols-[1.25fr_1fr]">
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="border-b border-line px-3.5 py-2.5">
              <span className="text-[11px] font-medium text-foreground">
                Projects
              </span>
            </div>

            <Table className="text-[11px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-8 px-3">Name</TableHead>
                  <TableHead className="h-8 px-3">Status</TableHead>
                  <TableHead className="h-8 px-3 text-right">Usage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.name}>
                    <TableCell className="px-3 py-2 font-medium text-foreground">
                      {row.name}
                    </TableCell>
                    <TableCell className="px-3 py-2">
                      <Badge
                        variant={row.status === "Active" ? "soft" : "neutral"}
                        size="sm"
                      >
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-3 py-2 text-right text-muted">
                      {row.usage}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="rounded-lg border border-line bg-surface p-3.5">
            <p className="text-[11px] font-medium text-foreground">Activity</p>

            <ul className="mt-3 space-y-3">
              {activity.map((item) => (
                <li key={item.name} className="flex items-start gap-2.5">
                  <Avatar
                    aria-label={item.name}
                    fallback={item.initials}
                    size="sm"
                  />
                  <p className="min-w-0 flex-1 text-[11px] leading-4 text-muted">
                    <span className="font-medium text-foreground">
                      {item.name.split(" ")[0]}
                    </span>{" "}
                    {item.action}
                  </p>
                  <span className="font-mono text-[10px] text-faint">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthPreview() {
  return (
    <div className="grid min-h-[420px] grid-cols-1 bg-background @sm:grid-cols-[1fr_1.1fr]">
      <div className="hidden flex-col justify-between border-r border-line bg-soft/60 p-7 @sm:flex">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-[10px] font-semibold text-background">
            E
          </span>
          <span className="text-sm font-medium tracking-tight text-foreground">
            Ellora
          </span>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            One workspace
          </p>
          <p className="mt-3 text-xl font-medium leading-tight tracking-[-0.03em] text-foreground">
            Everything your team ships, in one place.
          </p>
          <p className="mt-3 text-xs leading-5 text-muted">
            Projects, deployments and activity — without another dashboard to
            maintain.
          </p>
        </div>

        <p className="font-mono text-[10px] text-faint">
          © {new Date().getFullYear()} Ellora, Inc.
        </p>
      </div>

      <div className="flex items-center justify-center p-6 @sm:p-8">
        <div className="w-full max-w-[280px]">
          <h3 className="text-lg font-medium tracking-[-0.02em] text-foreground">
            Welcome back
          </h3>
          <p className="mt-1 text-xs text-muted">
            Sign in to continue to your workspace.
          </p>

          <form className="mt-6 space-y-4" onSubmit={(event) => event.preventDefault()}>
            <div className="space-y-1.5">
              <label
                htmlFor="template-email"
                className="block text-xs font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="template-email"
                type="email"
                size="sm"
                placeholder="you@company.com"
                leadingIcon={<Mail className="size-4" />}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="template-password"
                  className="block text-xs font-medium text-foreground"
                >
                  Password
                </label>
                <span className="text-[11px] text-faint">Forgot?</span>
              </div>
              <Input
                id="template-password"
                type="password"
                size="sm"
                placeholder="••••••••"
              />
            </div>

            <Checkbox size="sm" defaultChecked>
              Remember this device
            </Checkbox>

            <Button size="sm" className="w-full">
              Sign in
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-[10px] uppercase tracking-[0.14em] text-faint">
              or
            </span>
            <Separator className="flex-1" />
          </div>

          <Button size="sm" variant="outline" className="w-full">
            Continue with GitHub
          </Button>

          <p className="mt-5 text-center text-[11px] text-faint">
            No account?{" "}
            <span className="font-medium text-foreground">Create one</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function SettingsPreview() {
  return (
    <div className="min-h-[420px] bg-background p-6 sm:p-8">
      <div className="mx-auto max-w-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium tracking-[-0.02em] text-foreground">
              Workspace settings
            </h3>
            <p className="mt-1 text-xs text-muted">
              Manage how your team works in this workspace.
            </p>
          </div>

          <Badge variant="soft" size="sm" dot>
            Pro
          </Badge>
        </div>

        <div className="mt-6 space-y-5">
          <div className="rounded-lg border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Product updates
                </p>
                <p className="mt-0.5 text-[11px] leading-4 text-muted">
                  A short note when something ships.
                </p>
              </div>
              <Switch defaultChecked size="sm" aria-label="Product updates" />
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Weekly digest
                </p>
                <p className="mt-0.5 text-[11px] leading-4 text-muted">
                  A Monday summary of activity.
                </p>
              </div>
              <Switch size="sm" aria-label="Weekly digest" />
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-4">
            <label
              htmlFor="template-workspace"
              className="block text-xs font-medium text-foreground"
            >
              Workspace name
            </label>
            <Input
              id="template-workspace"
              size="sm"
              defaultValue="Atlas"
              className="mt-2"
            />
            <p className="mt-2 text-[11px] text-faint">
              Used in URLs and notification emails.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button size="sm" variant="ghost">
              Cancel
            </Button>
            <Button size="sm">
              <Check className="size-4" />
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsBlockPreview() {
  return (
    <div className="grid min-h-[220px] grid-cols-1 gap-2.5 bg-background p-5 sm:grid-cols-3">
      {[
        { label: "Monthly revenue", value: "$48,200", delta: "+12.4%" },
        { label: "Active users", value: "2,841", delta: "+3.1%" },
        { label: "Churn", value: "1.2%", delta: "-0.4%" },
      ].map((stat) => (
        <div
          key={stat.label}
          className="rounded-lg border border-line bg-surface p-4"
        >
          <p className="text-[10px] uppercase tracking-[0.12em] text-faint">
            {stat.label}
          </p>
          <p className="mt-2 text-lg font-medium tracking-tight text-foreground">
            {stat.value}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-success">
            <ArrowUpRight className="size-3" />
            {stat.delta}
          </p>
        </div>
      ))}
    </div>
  );
}

export function SearchBlockPreview() {
  return (
    <div className="flex min-h-[220px] flex-col justify-center bg-background p-6">
      <div className="mx-auto w-full max-w-sm">
        <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3">
          <Search className="size-4 shrink-0 text-faint" aria-hidden="true" />
          <Input
            size="sm"
            placeholder="Search projects, people, docs…"
            className="border-0 bg-transparent px-0 focus-visible:outline-none"
            aria-label="Search workspace"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint">
            ⌘K
          </kbd>
        </div>

        <div className="mt-2 overflow-hidden rounded-lg border border-line bg-surface">
          {[
            { label: "Aurora", kind: "Project" },
            { label: "Design system", kind: "Doc" },
            { label: "Ava Carter", kind: "Person" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={
                index === 0
                  ? "flex items-center justify-between bg-soft px-3 py-2"
                  : "flex items-center justify-between border-t border-line px-3 py-2"
              }
            >
              <span className="text-xs font-medium text-foreground">
                {item.label}
              </span>
              <span className="font-mono text-[10px] text-faint">
                {item.kind}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
