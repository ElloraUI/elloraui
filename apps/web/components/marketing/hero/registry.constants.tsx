import { useState, type ReactNode } from "react";
import { ArrowUpRight, Check, X, Rocket } from "lucide-react";

import { cn } from "@/lib/cn";

export interface RegistryEntry {
  id: string;
  name: string;
  filename: string;
  code: string;
  render: () => ReactNode;
}

/* -------------------------------------------------------------------------- */
/* Component source examples                                                  */
/* -------------------------------------------------------------------------- */

const buttonCode = `<Button variant="primary" size="lg">
  Deploy
  <ArrowUpRight />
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

const switchCode = `const [enabled, setEnabled] = useState(true);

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
  <Toast.Title>Deployment completed</Toast.Title>
  <Toast.Description>
    Your project is now live.
  </Toast.Description>
</Toast>`;

/* -------------------------------------------------------------------------- */
/* Button preview                                                             */
/* -------------------------------------------------------------------------- */

function LiveButton() {
  const [deployed, setDeployed] = useState(false);

  return (
    <div className="flex flex-col items-center gap-5">

      <div className="flex flex-wrap items-center justify-center gap-3">

        <button
          type="button"
          onClick={() => {
            setDeployed(true);
            window.setTimeout(() => setDeployed(false), 2200);
          }}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-gradient-to-b from-blue-500 to-blue-700 px-5 text-sm font-medium text-white shadow-[0_3px_0_0_#1e40af,0_5px_12px_rgba(37,99,235,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-blue-600 active:translate-y-[2px] active:shadow-none"
        >
          {deployed ? (
            <>
              <Check className="h-4 w-4" />
              Deployed
            </>
          ) : (
            <>
              Deploy
              <ArrowUpRight className="h-4 w-4" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDeployed(false)}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-5 text-sm font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-soft"
        >
          Preview
        </button>

      </div>

      <p className="text-[11px] text-muted">
        {deployed
          ? "Your deployment was successful."
          : "Try interacting with the buttons."}
      </p>

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Input preview                                                              */
/* -------------------------------------------------------------------------- */

function LiveInput() {
  const [value, setValue] = useState("");

  return (
    <div className="flex w-full max-w-[340px] flex-col gap-3">

      <div className="flex items-center justify-between">
        <label
          htmlFor="reg-input"
          className="text-sm font-semibold text-foreground"
        >
          Project name
        </label>

        <span className="text-[10px] text-faint">
          REQUIRED
        </span>
      </div>

      <div className="relative">

        <input
          id="reg-input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="atlas-web"
          className="h-11 w-full rounded-md border border-line-strong bg-surface px-4 pr-10 text-sm text-foreground outline-none transition-all placeholder:text-faint focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        />

        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Clear project name"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-faint transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

      </div>

      <div className="flex items-center justify-between">

        <span className="text-xs text-muted">
          Used for the deployment URL.
        </span>

        <span className="text-[10px] text-faint">
          {value.length}/40
        </span>

      </div>

      {value && (
        <div className="rounded-md border border-blue-500/15 bg-blue-500/[0.04] px-3 py-2">
          <p className="text-[10px] text-muted">
            Preview URL
          </p>

          <p className="mt-1 font-mono text-xs text-blue-600 dark:text-blue-400">
            {value.toLowerCase().replace(/[^a-z0-9-]/g, "-")}.elloraui.app
          </p>
        </div>
      )}

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Switch preview                                                             */
/* -------------------------------------------------------------------------- */

function LiveSwitch() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex w-full max-w-[340px] flex-col gap-5">

      <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-4">

        <div className="space-y-1">

          <p className="text-sm font-semibold text-foreground">
            Notifications
          </p>

          <p className="text-xs text-muted">
            Receive project updates and alerts.
          </p>

        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Enable notifications"
          onClick={() => setEnabled((current) => !current)}
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20",
            enabled ? "bg-blue-500" : "bg-line-strong",
          )}
        >

          <span
            className={cn(
              "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
              enabled && "translate-x-5",
            )}
          />

        </button>

      </div>

      <p className="text-center text-xs text-muted">
        Notifications are{" "}
        <span
          className={cn(
            "font-semibold",
            enabled ? "text-emerald-500" : "text-muted",
          )}
        >
          {enabled ? "enabled" : "disabled"}
        </span>
      </p>

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tabs preview                                                               */
/* -------------------------------------------------------------------------- */

function LiveTabs() {
  const [active, setActive] = useState("Overview");

  const tabs = ["Overview", "Activity", "Settings"];

  const descriptions: Record<string, string> = {
    Overview: "Monitor your project, deployments and infrastructure health.",
    Activity: "Track recent changes, deployment events and team activity.",
    Settings: "Manage project preferences, access and configuration.",
  };

  return (
    <div className="flex w-full max-w-[360px] flex-col gap-4">

      <div className="flex gap-1 rounded-lg border border-line bg-surface p-1">

        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            aria-pressed={active === tab}
            className={cn(
              "relative flex-1 rounded-md px-3 py-2 text-xs font-medium transition-all duration-200",
              active === tab
                ? "bg-blue-500 text-white shadow-sm"
                : "text-muted hover:bg-soft hover:text-foreground",
            )}
          >
            {tab}
          </button>
        ))}

      </div>

      <div
        key={active}
        className="rounded-lg border border-line bg-surface p-5 animate-in fade-in slide-in-from-bottom-1 duration-200"
      >

        <div className="flex items-center justify-between">

          <p className="text-sm font-semibold text-foreground">
            {active}
          </p>

          <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[9px] font-medium text-blue-600 dark:text-blue-400">
            ACTIVE VIEW
          </span>

        </div>

        <p className="mt-2 text-xs leading-6 text-muted">
          {descriptions[active]}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">

          {["Deployments", "Projects", "Events"].map((item, index) => (
            <div
              key={item}
              className="rounded-md border border-line bg-raised/50 p-2.5"
            >
              <p className="text-[9px] text-faint">
                {item}
              </p>

              <p className="mt-1 text-base font-semibold text-foreground">
                {[12, 4, 28][index]}
              </p>
            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Toast preview                                                              */
/* -------------------------------------------------------------------------- */

function LiveToast() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-4">

      {visible ? (
        <div
          role="status"
          className="flex w-full items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.16)] animate-in fade-in slide-in-from-bottom-2 duration-300"
        >

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
            <Check className="h-4 w-4 text-emerald-500" />
          </div>

          <div className="min-w-0 flex-1">

            <div className="flex items-center gap-2">

              <p className="text-sm font-semibold text-foreground">
                Deployment completed
              </p>

              <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-600 dark:text-emerald-400">
                SUCCESS
              </span>

            </div>

            <p className="mt-1 text-xs leading-5 text-muted">
              Your project is now live and ready to use.
            </p>

            <button
              type="button"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
            >
              View deployment
              <ArrowUpRight className="h-3 w-3" />
            </button>

          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setVisible(false)}
            className="text-faint transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>

        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">

          <p className="text-xs text-muted">
            Notification dismissed.
          </p>

          <button
            type="button"
            onClick={() => setVisible(true)}
            className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-soft"
          >
            <Rocket className="h-3.5 w-3.5" />
            Show notification
          </button>

        </div>
      )}

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Registry                                                                   */
/* -------------------------------------------------------------------------- */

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