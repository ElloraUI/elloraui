export interface LabMode {
  id: "switch" | "button" | "input" | "badge";
  label: string;
  filename: string;
  code: string;
  render: () => React.ReactNode;
}

const switchCode = `const [enabled, setEnabled] = useState(false);

return (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    onClick={() => setEnabled(!enabled)}
    className={cn(
      "h-6 w-11 rounded-full transition",
      enabled ? "bg-orange-500" : "bg-neutral-200"
    )}
  >
    <span
      className={cn(
        "block h-5 w-5 translate-x-0.5 rounded-full bg-white transition",
        enabled && "translate-x-5"
      )}
    />
  </button>
);`;

const buttonCode = `<Button variant="accent" size="lg" arrow>
  Get started
</Button>

<Button variant="secondary" size="lg">
  Documentation
</Button>`;

const inputCode = `<label htmlFor="email" className="text-sm font-medium">
  Email
</label>

<input
  id="email"
  type="email"
  placeholder="you@company.com"
  className="h-11 w-full rounded-xl border
    border-neutral-200 px-4 outline-none
    transition focus:border-neutral-950"
/>`;

const badgeCode = `<Badge variant="success">Deployed</Badge>
<Badge variant="neutral">Beta</Badge>
<Badge variant="outline">v1.0</Badge>`;

function LiveSwitch() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-neutral-900">
          Notifications
        </span>
        <span className="text-xs text-neutral-500">
          Receive updates about the library.
        </span>
      </div>

      <div className="ml-auto">
        <LiveSwitchControl />
      </div>
    </div>
  );
}

function LiveSwitchControl() {
  const [enabled, setEnabled] = React.useState(true);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled((current) => !current)}
      className={cn(
        "relative h-6 w-11 rounded-full transition-colors duration-300",
        enabled ? "bg-orange-500" : "bg-neutral-200"
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300",
          enabled && "translate-x-5"
        )}
      />
    </button>
  );
}

function LiveButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-medium text-neutral-950 transition-colors hover:bg-orange-400"
      >
        Get started
      </button>

      <button
        type="button"
        className="inline-flex h-11 items-center rounded-xl border border-neutral-300 bg-white px-6 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950"
      >
        Documentation
      </button>
    </div>
  );
}

function LiveInput() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <label
        htmlFor="lab-email"
        className="text-sm font-medium text-neutral-900"
      >
        Email
      </label>

      <input
        id="lab-email"
        type="email"
        placeholder="you@company.com"
        className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-950 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-950"
      />
    </div>
  );
}

function LiveBadge() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Deployed
      </span>

      <span className="inline-flex rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
        Beta
      </span>

      <span className="inline-flex rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
        v1.0
      </span>
    </div>
  );
}

export const labModes: LabMode[] = [
  {
    id: "switch",
    label: "Switch",
    filename: "components/switch.tsx",
    code: switchCode,
    render: () => <LiveSwitch />,
  },
  {
    id: "button",
    label: "Button",
    filename: "components/button.tsx",
    code: buttonCode,
    render: () => <LiveButton />,
  },
  {
    id: "input",
    label: "Input",
    filename: "components/input.tsx",
    code: inputCode,
    render: () => <LiveInput />,
  },
  {
    id: "badge",
    label: "Badge",
    filename: "components/badge.tsx",
    code: badgeCode,
    render: () => <LiveBadge />,
  },
];