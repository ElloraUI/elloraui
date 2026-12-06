"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

const managers = [
  { id: "npm", label: "npm", command: "npx @elloraui/cli add button" },
  { id: "pnpm", label: "pnpm", command: "pnpm dlx @elloraui/cli add button" },
  { id: "yarn", label: "yarn", command: "yarn dlx @elloraui/cli add button" },
  { id: "bun", label: "bun", command: "bunx @elloraui/cli add button" },
] as const;

type ManagerId = (typeof managers)[number]["id"];

const TYPING_DELAY_MS = 420;
const CHARACTER_DELAY_MS = 30;
const LINE_DELAY_MS = 560;
const SUCCESS_DELAY_MS = 420;

const outputLines = [
  { tone: "info", text: "Resolving registry…" },
  { tone: "info", text: "Resolving dependencies…" },
  { tone: "info", text: "Writing components/ui/button.tsx" },
  { tone: "success", text: "button installed — it is yours now." },
] as const;

export function InstallTerminal() {
  const [activeId, setActiveId] = useState<ManagerId>("pnpm");
  const [copied, setCopied] = useState(false);

  const active = managers.find((manager) => manager.id === activeId)!;
  const command = active.command;

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_32px_80px_-40px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-line-strong/90" />
            <span className="h-3 w-3 rounded-full bg-line-strong/60" />
            <span className="h-3 w-3 rounded-full bg-line-strong/40" />
          </div>

          <span className="font-mono text-xs text-faint">
            terminal — zsh
          </span>
        </div>

        <button
          type="button"
          onClick={copy}
          aria-label="Copy install command"
          className="flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-xs text-faint transition-colors hover:bg-soft hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-1 border-b border-line bg-soft/50 px-3 py-2">
        {managers.map((manager) => (
          <button
            key={manager.id}
            type="button"
            onClick={() => setActiveId(manager.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 font-mono text-xs transition-colors",
              manager.id === activeId
                ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                : "text-faint hover:text-foreground"
            )}
          >
            {manager.label}
          </button>
        ))}
      </div>

      <TerminalSession key={active.id} command={command} />
    </div>
  );
}

function TerminalSession({ command }: { command: string }) {
  const [typed, setTyped] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i <= command.length; i += 1) {
      timers.push(
        setTimeout(() => setTyped(i), TYPING_DELAY_MS + i * CHARACTER_DELAY_MS)
      );
    }

    for (let i = 1; i <= outputLines.length; i += 1) {
      timers.push(
        setTimeout(
          () => setVisibleLines(i),
          TYPING_DELAY_MS +
            command.length * CHARACTER_DELAY_MS +
            i * LINE_DELAY_MS
        )
      );
    }

    timers.push(
      setTimeout(
        () => setDone(true),
        TYPING_DELAY_MS +
          command.length * CHARACTER_DELAY_MS +
          (outputLines.length + 1) * LINE_DELAY_MS +
          SUCCESS_DELAY_MS
      )
    );

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [command]);

  const commandTokens = command.split(" ");
  const commandPrefix = command.slice(0, typed);
  const commandSuffix = command.slice(typed);

  return (
    <div className="min-h-[264px] bg-code p-5 font-mono text-[13px] leading-7">
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div
            key="typing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3"
          >
            <span className="shrink-0 text-neutral-500">~</span>
            <span className="break-all">
              <span className="text-zinc-200">{commandPrefix}</span>
              {commandSuffix && (
                <span className="text-neutral-600">{commandSuffix}</span>
              )}
            </span>
            <span
              className="mt-1 inline-block h-4 w-[7px] animate-pulse bg-neutral-300"
              aria-hidden="true"
            />
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-start gap-3"
          >
            <span className="shrink-0 text-neutral-500">~</span>
            <span className="break-all">
              {commandTokens.map((token, index) => (
                <span
                  key={index}
                  className={
                    token.includes("elloraui") || token === "ellora"
                      ? "text-emerald-300"
                      : "text-zinc-200"
                  }
                >
                  {token}
                  {index < commandTokens.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
            <span
              className="mt-1 inline-block h-4 w-[7px] animate-pulse bg-neutral-300"
              aria-hidden="true"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {outputLines.slice(0, visibleLines).map((line) => (
          <motion.div
            key={line.text}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION.duration.fast,
              ease: MOTION.ease,
            }}
            className="flex items-start gap-3"
          >
            <span className="shrink-0 text-neutral-500">▸</span>
            <span
              className={
                line.tone === "success"
                  ? "text-emerald-300"
                  : "text-neutral-400"
              }
            >
              {line.text}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}