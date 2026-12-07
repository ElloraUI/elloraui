import { useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface RegistryEntry {
  id: string;
  name: string;
  filename: string;
  code: string;
  render: () => ReactNode;
}

/* ---------------------------------- */
/* Component source examples          */
/* ---------------------------------- */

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

const tabsCode = `const [active, setActive] = useState("overview");

<Tabs value={active} onValueChange={setActive}>
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
</Tabs>`;

const toastCode = `<Toast open={open} onOpenChange={setOpen}>
  <Toast.Title>Deployment started</Toast.Title>
  <Toast.Description>
    Your project is being deployed.
  </Toast.Description>
</Toast>`;

/* ---------------------------------- */
/* Button preview                     */
/* ---------------------------------- */

function LiveButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background shadow-lg shadow-black/[0.08] transition-all hover:-translate-y-0.5"
      >
        Deploy
        <span aria-hidden="true">→</span>
      </button>

      <button
        type="button"
        className="inline-flex h-11 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm font-medium text-foreground transition-all hover:border-blue-500/50 hover:bg-soft"
      >
        Preview
      </button>
    </div>
  );
}

/* ---------------------------------- */
/* Input preview                      */
/* ---------------------------------- */

function LiveInput() {
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-2.5">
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
        className="h-11 w-full rounded-lg border border-line-strong bg-surface px-4 text-sm text-foreground outline-none transition-all placeholder:text-faint focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
      />

      <span className="text-xs text-muted">
        Used for the deployment URL.
      </span>
    </div>
  );
}

/* ---------------------------------- */
/* Switch preview                     */
/* ---------------------------------- */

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
          enabled ? "bg-blue-500" : "bg-line-strong"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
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

/* ---------------------------------- */
/* Tabs preview                       */
/* ---------------------------------- */

function LiveTabs() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Activity", "Settings"];

  return (
    <div className="flex w-full max-w-[340px] flex-col gap-5">
      <div className="flex gap-1 rounded-xl border border-line bg-surface p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            aria-pressed={active === tab}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200",
              active === tab
                ? "bg-blue-500 text-white shadow-sm"
                : "text-muted hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-surface p-4">
        <p className="text-sm font-semibold text-foreground">
          {active}
        </p>

        <p className="mt-1 text-xs leading-5 text-muted">
          {active === "Overview" &&
            "Monitor your project and deployment activity."}

          {active === "Activity" &&
            "View recent changes and project events."}

          {active === "Settings" &&
            "Manage your project preferences and configuration."}
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------- */
/* Toast preview                      */
/* ---------------------------------- */

function LiveToast() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-4">
      {visible ? (
        <div className="flex w-full items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.18)]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Deployment started
            </p>

            <p className="mt-1 text-xs leading-5 text-muted">
              Your project is being deployed.
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setVisible(false)}
            className="ml-auto text-lg leading-none text-faint transition-colors hover:text-foreground"
          >
            ×
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-soft"
        >
          Show notification
        </button>
      )}
    </div>
  );
}

/* ---------------------------------- */
/* Registry                           */
/* ---------------------------------- */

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