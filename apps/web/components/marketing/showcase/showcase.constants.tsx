import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export type ShowcaseCategory =
  | "Buttons"
  | "Inputs"
  | "Navigation"
  | "Feedback"
  | "Data";

export interface ShowcaseItem {
  id: string;
  title: string;
  category: ShowcaseCategory;
  render: () => ReactNode;
}

export const showcaseCategories: ShowcaseCategory[] = [
  "Buttons",
  "Inputs",
  "Navigation",
  "Feedback",
  "Data",
];

function SwitchPreview() {
  const [enabled, setEnabled] = useState(true);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled((current) => !current)}
      className="flex items-center gap-3"
    >
      <span className="text-left">
        <span className="block text-sm font-medium text-foreground">
          Auto-save
        </span>
        <span className="block text-xs text-muted">
          Persist changes instantly
        </span>
      </span>

      <span
        className={cn(
          "relative ml-auto h-6 w-11 rounded-full transition-colors duration-300",
          enabled ? "bg-foreground" : "bg-line-strong"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-background shadow-sm transition-transform duration-300",
            enabled && "translate-x-5"
          )}
        />
      </span>
    </button>
  );
}

function ButtonPreview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        className="inline-flex h-10 items-center rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85"
      >
        Primary
      </button>

      <button
        type="button"
        className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground"
      >
        Secondary
      </button>

      <button
        type="button"
        className="inline-flex h-10 items-center rounded-lg border border-line px-5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        Ghost
      </button>
    </div>
  );
}

function InputPreview() {
  return (
    <div className="w-full max-w-[260px]">
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        Project name
      </label>

      <input
        type="text"
        placeholder="e.g. atlas-web"
        className="h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-foreground"
      />
    </div>
  );
}

function CheckboxPreview() {
  const [checked, setChecked] = useState(true);

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => setChecked((current) => !current)}
      className="flex items-center gap-3"
    >
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-200",
          checked
            ? "border-foreground bg-foreground text-background"
            : "border-line-strong bg-surface"
        )}
      >
        {checked && (
          <svg
            viewBox="0 0 10 8"
            fill="none"
            className="h-2.5 w-2.5"
            aria-hidden="true"
          >
            <path
              d="M1 4l2.5 2.5L9 1"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>

      <span className="text-sm text-muted">Enabled everywhere</span>
    </button>
  );
}

function TabsPreview() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Activity", "Settings"];

  return (
    <div className="w-full max-w-[260px]">
      <div className="flex gap-1 rounded-lg border border-line bg-soft p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active === tab
                ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                : "text-muted hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

function BadgePreview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
        <span className="h-1.5 w-1.5 rounded-full bg-success" />
        Production
      </span>

      <span className="inline-flex rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-muted">
        Preview
      </span>

      <span className="inline-flex rounded-full border border-line px-3 py-1 font-mono text-xs text-faint">
        v1.0.3
      </span>
    </div>
  );
}

function TooltipPreview() {
  return (
    <div className="group relative">
      <button
        type="button"
        className="h-10 w-10 rounded-lg border border-line-strong bg-surface text-sm font-medium text-muted transition-colors hover:border-foreground hover:text-foreground"
        aria-label="Component with tooltip"
      >
        ?
      </button>

      <span className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-3 py-1.5 text-xs text-background opacity-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] transition-opacity duration-200 group-hover:opacity-100">
        Copy to clipboard
      </span>
    </div>
  );
}

function StatPreview() {
  return (
    <div className="w-full max-w-[240px] rounded-xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">Weekly visits</span>

        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
          +12.4%
        </span>
      </div>

      <p className="mt-3 text-3xl font-medium tracking-tight text-foreground">
        84,210
      </p>

      <div className="mt-4 flex h-8 items-end gap-1">
        {[35, 55, 40, 70, 50, 85, 62, 95, 74, 100, 68, 90].map(
          (height, index) => (
            <span
              key={index}
              style={{ height: `${height}%` }}
              className={cn(
                "flex-1 rounded-sm",
                index % 3 === 0 ? "bg-foreground/80" : "bg-line-strong"
              )}
            />
          )
        )}
      </div>
    </div>
  );
}

function AvatarPreview() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex -space-x-2.5">
        {[
          { initials: "AR", color: "bg-foreground/10 text-foreground" },
          { initials: "JM", color: "bg-foreground/15 text-foreground" },
          { initials: "KL", color: "bg-foreground/20 text-foreground" },
          { initials: "+9", color: "bg-foreground text-background" },
        ].map((avatar) => (
          <span
            key={avatar.initials}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border-2 border-soft text-[11px] font-medium",
              avatar.color
            )}
          >
            {avatar.initials}
          </span>
        ))}
      </div>

      <span className="text-xs text-muted">
        12 people working on this project
      </span>
    </div>
  );
}

function SelectPreview() {
  const [value, setValue] = useState("production");

  return (
    <div className="flex w-full max-w-[240px] items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3">
      <div>
        <span className="block text-xs text-faint">Environment</span>
        <span className="block text-sm font-medium text-foreground">
          {value === "production" ? "Production" : "Staging"}
        </span>
      </div>

      <div className="flex gap-1 rounded-md bg-soft p-0.5">
        {["production", "staging"].map((env) => (
          <button
            key={env}
            type="button"
            onClick={() => setValue(env)}
            className={cn(
              "rounded px-2 py-1 text-[11px] font-medium transition-colors",
              value === env
                ? "bg-foreground text-background"
                : "text-muted"
            )}
          >
            {env}
          </button>
        ))}
      </div>
    </div>
  );
}

function ProgressPreview() {
  return (
    <div className="w-full max-w-[240px]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-muted">Deployment</span>
        <span className="font-mono text-faint">72%</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full w-[72%] rounded-full bg-foreground" />
      </div>

      <p className="mt-2.5 text-xs text-faint">
        Building · 12 of 14 steps complete
      </p>
    </div>
  );
}

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "button",
    title: "Button",
    category: "Buttons",
    render: () => <ButtonPreview />,
  },
  {
    id: "input",
    title: "Input",
    category: "Inputs",
    render: () => <InputPreview />,
  },
  {
    id: "switch",
    title: "Switch",
    category: "Inputs",
    render: () => <SwitchPreview />,
  },
  {
    id: "checkbox",
    title: "Checkbox",
    category: "Inputs",
    render: () => <CheckboxPreview />,
  },
  {
    id: "select",
    title: "Select",
    category: "Inputs",
    render: () => <SelectPreview />,
  },
  {
    id: "tabs",
    title: "Tabs",
    category: "Navigation",
    render: () => <TabsPreview />,
  },
  {
    id: "tooltip",
    title: "Tooltip",
    category: "Feedback",
    render: () => <TooltipPreview />,
  },
  {
    id: "badge",
    title: "Badge",
    category: "Feedback",
    render: () => <BadgePreview />,
  },
  {
    id: "progress",
    title: "Progress",
    category: "Feedback",
    render: () => <ProgressPreview />,
  },
  {
    id: "stat",
    title: "Stat card",
    category: "Data",
    render: () => <StatPreview />,
  },
  {
    id: "avatar",
    title: "Avatar stack",
    category: "Data",
    render: () => <AvatarPreview />,
  },
];