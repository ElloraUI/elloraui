"use client";

import { Check, Copy, FileJson, Terminal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

type Method = "cli" | "manual";
type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

const packageManagers: { id: PackageManager; label: string }[] = [
  { id: "pnpm", label: "pnpm" },
  { id: "npm", label: "npm" },
  { id: "yarn", label: "yarn" },
  { id: "bun", label: "bun" },
];

function commandFor(manager: PackageManager, names: string[]) {
  const args = names.join(" ");

  switch (manager) {
    case "npm":
      return `npx @elloraui/cli add ${args}`;
    case "yarn":
      return `yarn dlx @elloraui/cli add ${args}`;
    case "bun":
      return `bunx @elloraui/cli add ${args}`;
    default:
      return `pnpm dlx @elloraui/cli add ${args}`;
  }
}

function CopyRow({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 font-mono text-[13px] text-code-foreground">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="select-none text-code-foreground/35">$</span>
        <code className="truncate">{value}</code>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied" : `Copy ${value}`}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-code-foreground/50 transition-colors hover:bg-white/10 hover:text-code-foreground focus-visible:ring-2 focus-visible:ring-white/60"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function Install({ slug }: { slug: string }) {
  const [method, setMethod] = useState<Method>("cli");
  const [manager, setManager] = useState<PackageManager>("pnpm");

  const names = slug.split(/\s+/).filter(Boolean);
  const command = commandFor(manager, names);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <div
          role="group"
          aria-label="Installation method"
          className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5"
        >
          {(
            [
              { id: "cli" as const, label: "CLI", icon: Terminal },
              { id: "manual" as const, label: "Manual", icon: FileJson },
            ]
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={method === id}
              onClick={() => setMethod(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                method === id
                  ? "bg-surface text-foreground shadow-xs"
                  : "text-muted hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {method === "cli" && (
          <div
            role="group"
            aria-label="Package manager"
            className="inline-flex items-center gap-0.5"
          >
            {packageManagers.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={manager === item.id}
                onClick={() => setManager(item.id)}
                className={cn(
                  "rounded px-2 py-1 font-mono text-[11.5px] transition-colors",
                  manager === item.id
                    ? "text-foreground"
                    : "text-faint hover:text-muted"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 bg-code p-4">
        {method === "cli" ? (
          <>
            <CopyRow value={command} />
            <p className="text-xs leading-5 text-code-foreground/50">
              Copies the component and its local helpers into{" "}
              <code className="text-code-foreground/75">components/ui</code>.
            </p>
          </>
        ) : (
          <>
            {names.map((name) => (
              <CopyRow
                key={name}
                value={`https://elloraui.com/r/${name}.json`}
              />
            ))}
            <p className="text-xs leading-5 text-code-foreground/50">
              Each registry item lists its exact source, local files and npm
              dependencies. Keep the relative imports intact.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
