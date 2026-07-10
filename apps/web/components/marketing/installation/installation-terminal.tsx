import { CheckCircle2, Terminal } from "lucide-react";

import { terminalLines } from "./installation.constants";

export function InstallationTerminal() {
  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-950 shadow-2xl">
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-yellow-400" />
          <span className="h-3 w-3 rounded-full bg-green-400" />
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <Terminal className="h-4 w-4" />
          terminal
        </div>
      </div>

      <div className="space-y-5 p-7 font-mono text-sm">
        {terminalLines.map((line) => {
          if (line.type === "command") {
            return (
              <div key={line.value}>
                <span className="text-neutral-500">$ </span>

                <span className="text-white">
                  {line.value}
                </span>
              </div>
            );
          }

          return (
            <div
              key={line.value}
              className="flex items-center gap-3"
            >
              <CheckCircle2 className="h-4 w-4 text-green-400" />

              <span className="text-neutral-300">
                {line.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}