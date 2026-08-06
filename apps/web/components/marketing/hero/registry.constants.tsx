import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface RegistryEntry {
  id: string;
  name: string;
  filename: string;
  code: string;
  render: () => ReactNode;
}

const buttonCode = `<Button variant="primary" size="lg">
  Deploy
</Button>

<Button variant="secondary" size="lg">
  Preview
</Button>`;

const inputCode = `<Input
  name="project"
  label="Project name"
  placeholder="atlas-web"
  hint="Used for the deployment URL."
/>`;

const switchCode = `const [enabled, setEnabled] = useState(false);

<Switch
  checked={enabled}
  onChange={setEnabled}
  label="Enable notifications"
/>`;

const tabsCode = `<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
</Tabs>`;

const toastCode = `<Toast open={open} onOpenChange={setOpen}>
  <Toast.Title>Deployment started</Toast.Title>
  <Toast.Description>Building 12 files…</Toast.Description>
</Toast>`;

function LiveButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <span className="inline-flex h-10 items-center rounded-lg bg-foreground px-5 text-sm font-medium text-background">
        Deploy
      </span>

      <span className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm font-medium text-foreground">
        Preview
      </span>
    </div>
  );
}

function LiveInput() {
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-2">
      <label
        htmlFor="reg-input"
        className="text-sm font-medium text-foreground"
      >
        Project name
      </label>

      <input
        id="reg-input"
        type="text"
        placeholder="atlas-web"
        className="h-11 w-full rounded-lg border border-line-strong bg-surface px-4 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-foreground"
      />

      <span className="text-xs text-faint">
        Used for the deployment URL.
      </span>
    </div>
  );
}

function LiveSwitch() {
  const [enabled, setEnabled] = useState(true);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled((current) => !current)}
      className="flex items-center gap-3"
    >
      <span
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors duration-200",
          enabled ? "bg-foreground" : "bg-line-strong"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-background shadow-sm transition-transform duration-200",
            enabled && "translate-x-5"
          )}
        />
      </span>

      <span className="text-sm font-medium text-foreground">
        Enable notifications
      </span>
    </button>
  );
}

function LiveTabs() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Activity", "Settings"];

  return (
    <div className="flex w-full max-w-[280px] gap-1 rounded-lg border border-line bg-soft p-1">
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
  );
}

function LiveToast() {
  return (
    <div className="flex w-full max-w-[300px] items-center gap-3 rounded-lg border border-line bg-surface p-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.18)]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success/10">
        <span className="h-2 w-2 rounded-full bg-success" />
      </span>

      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          Deployment started
        </p>
        <p className="mt-0.5 text-xs text-muted">Building 12 files…</p>
      </div>

      <span className="ml-auto text-faint">×</span>
    </div>
  );
}

export const registryEntries: RegistryEntry[] = [
  {
    id: "button",
    name: "Button",
    filename: "components/button.tsx",
    code: buttonCode,
    render: () => <LiveButton />,
  },
  {
    id: "input",
    name: "Input",
    filename: "components/input.tsx",
    code: inputCode,
    render: () => <LiveInput />,
  },
  {
    id: "switch",
    name: "Switch",
    filename: "components/switch.tsx",
    code: switchCode,
    render: () => <LiveSwitch />,
  },
  {
    id: "tabs",
    name: "Tabs",
    filename: "components/tabs.tsx",
    code: tabsCode,
    render: () => <LiveTabs />,
  },
  {
    id: "toast",
    name: "Toast",
    filename: "components/toast.tsx",
    code: toastCode,
    render: () => <LiveToast />,
  },
];