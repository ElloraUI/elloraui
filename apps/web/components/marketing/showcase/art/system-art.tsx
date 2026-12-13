import type { ReactNode } from "react";
import { Check } from "lucide-react";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-line bg-background p-4">
      <span className="text-[11px] font-medium uppercase tracking-wider text-faint">
        {title}
      </span>
      <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
        {children}
      </div>
    </div>
  );
}

const SWATCHES = [
  "bg-blue-600",
  "bg-blue-400",
  "bg-neutral-900",
  "bg-neutral-300",
  "bg-neutral-100",
];

const RADII = ["rounded-none", "rounded-md", "rounded-xl", "rounded-full"];
const SPACING = ["w-1", "w-2", "w-4", "w-6", "w-8"];

/** A style-guide board: colour, type, components, radius and spacing. */
export function SystemArt() {
  return (
    <div
      role="img"
      aria-label="Design system board showing colour, type, components and spacing"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Panel title="Color">
        <div className="flex h-24 overflow-hidden rounded-lg border border-line">
          {SWATCHES.map((swatch) => (
            <div key={swatch} className={`flex-1 ${swatch}`} />
          ))}
        </div>
        <p className="text-xs text-muted">Blue accent, neutral ink and paper</p>
      </Panel>

      <Panel title="Type">
        <p className="text-6xl font-semibold leading-none tracking-[-0.05em] text-foreground">
          Aa
        </p>
        <div>
          <p className="text-sm font-semibold text-foreground">Heading</p>
          <p className="mt-0.5 text-xs text-muted">Body copy sits here</p>
        </div>
      </Panel>

      <Panel title="Components">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white">
            Primary
          </span>
          <span className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-foreground">
            Secondary
          </span>
          <span className="rounded-md px-3 py-1.5 text-xs font-medium text-muted">
            Ghost
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="relative h-5 w-9 rounded-full bg-blue-600">
            <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-white" />
          </span>
          <span className="flex h-4 w-4 items-center justify-center rounded bg-blue-600 text-white">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="h-4 w-4 rounded border border-line-strong" />
        </div>
      </Panel>

      <Panel title="Radius & space">
        <div className="flex gap-2">
          {RADII.map((radius) => (
            <span
              key={radius}
              className={`h-10 w-10 border border-line-strong bg-soft ${radius}`}
            />
          ))}
        </div>

        <div className="space-y-1.5">
          {SPACING.map((width) => (
            <span
              key={width}
              className={`block h-1.5 rounded-full bg-blue-600/70 ${width}`}
            />
          ))}
        </div>
      </Panel>
    </div>
  );
}