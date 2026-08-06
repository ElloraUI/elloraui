import { useState } from "react";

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
  render: () => React.ReactNode;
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
        <span className="block text-sm font-medium text-neutral-900">
          Auto-save
        </span>
        <span className="block text-xs text-neutral-500">
          Persist changes instantly
        </span>
      </span>

      <span
        className={cn(
          "relative ml-auto h-6 w-11 rounded-full transition-colors duration-300",
          enabled ? "bg-orange-500" : "bg-neutral-200"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300",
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
        className="inline-flex h-10 items-center rounded-xl bg-neutral-950 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Primary
      </button>

      <button
        type="button"
        className="inline-flex h-10 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950"
      >
        Secondary
      </button>

      <button
        type="button"
        className="inline-flex h-10 items-center rounded-xl bg-orange-500 px-5 text-sm font-medium text-neutral-950 transition-colors hover:bg-orange-400"
      >
        Accent
      </button>
    </div>
  );
}

function InputPreview() {
  return (
    <div className="w-full max-w-[260px]">
      <label className="mb-1.5 block text-sm font-medium text-neutral-900">
        Project name
      </label>

      <input
        type="text"
        placeholder="e.g. atlas-web"
        className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-950 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-950"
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
            ? "border-orange-500 bg-orange-500 text-white"
            : "border-neutral-300 bg-white"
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

      <span className="text-sm text-neutral-700">Enabled everywhere</span>
    </button>
  );
}

function TabsPreview() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Activity", "Settings"];

  return (
    <div className="w-full max-w-[260px]">
      <div className="flex gap-1 rounded-xl border border-neutral-200 bg-neutral-50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={cn(
              "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              active === tab
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800"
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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Production
      </span>

      <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">
        Preview
      </span>

      <span className="inline-flex rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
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
        className="h-10 w-10 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-950"
        aria-label="Component with tooltip"
      >
        ?
      </button>

      <span className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-neutral-950 px-3 py-1.5 text-xs text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
        Copy to clipboard
      </span>
    </div>
  );
}

function StatPreview() {
  return (
    <div className="w-full max-w-[240px] rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500">
          Weekly visits
        </span>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
          +12.4%
        </span>
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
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
                index % 3 === 0
                  ? "bg-orange-500/70"
                  : "bg-neutral-200"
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
          { initials: "AR", color: "bg-orange-100 text-orange-700" },
          { initials: "JM", color: "bg-sky-100 text-sky-700" },
          { initials: "KL", color: "bg-violet-100 text-violet-700" },
          { initials: "+9", color: "bg-neutral-950 text-white" },
        ].map((avatar) => (
          <span
            key={avatar.initials}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold",
              avatar.color
            )}
          >
            {avatar.initials}
          </span>
        ))}
      </div>

      <span className="text-xs text-neutral-500">
        12 people working on this project
      </span>
    </div>
  );
}

function SelectPreview() {
  const [value, setValue] = useState("production");

  return (
    <div className="flex w-full max-w-[240px] items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
      <div>
        <span className="block text-xs text-neutral-500">Environment</span>
        <span className="block text-sm font-medium text-neutral-950">
          {value === "production" ? "Production" : "Staging"}
        </span>
      </div>

      <div className="flex gap-1 rounded-lg bg-neutral-100 p-0.5">
        {["production", "staging"].map((env) => (
          <button
            key={env}
            type="button"
            onClick={() => setValue(env)}
            className={cn(
              "rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
              value === env
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-500"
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
        <span className="font-medium text-neutral-700">Deployment</span>
        <span className="font-mono text-neutral-400">72%</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
        <div className="h-full w-[72%] rounded-full bg-orange-500" />
      </div>

      <p className="mt-2.5 text-xs text-neutral-500">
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