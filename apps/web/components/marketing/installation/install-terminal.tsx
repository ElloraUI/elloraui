"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

const managers = [
  { id: "npm", label: "npm", command: "npx ellora add button" },
  { id: "pnpm", label: "pnpm", command: "pnpm dlx ellora add button" },
  { id: "yarn", label: "yarn", command: "yarn dlx ellora add button" },
  { id: "bun", label: "bun", command: "bunx ellora add button" },
] as const;

const TYPING_DELAY_MS = 420;
const CHARACTER_DELAY_MS = 30;
const LINE_DELAY_MS = 560;
const SUCCESS_DELAY_MS = 420;

const outputLines = [
  { tone: "info", text: "Resolving registry…" },
  { tone: "info", text: "Installing dependencies…" },
  { tone: "info", text: "Writing files into src/components…" },
  { tone: "success", text: "button installed — it is yours now." },
] as const;

interface Timer {
  clear: () => void;
}

export function InstallTerminal() {
  const [activeId, setActiveId] =
    useState<(typeof managers)[number]["id"]>("pnpm");
  const [typed, setTyped] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const timersRef = useRef<Timer[]>([]);

  const active = managers.find((manager) => manager.id === activeId)!;

  useEffect(() => {
    setTyped(0);
    setVisibleLines(0);
    setDone(false);

    const timers: Timer[] = [];
    timersRef.current = timers;

    const push = (id: ReturnType<typeof setTimeout>) => {
      timers.push({
        clear: () => clearTimeout(id),
      });
    };

    const command = active.command;

    for (let i = 0; i <= command.length; i += 1) {
      push(
        setTimeout(() => {
          setTyped(i);
        }, TYPING_DELAY_MS + i * CHARACTER_DELAY_MS)
      );
    }

    for (let i = 1; i <= outputLines.length; i += 1) {
      push(
        setTimeout(() => {
          setVisibleLines(i);
        }, TYPING_DELAY_MS + command.length * CHARACTER_DELAY_MS + i * LINE_DELAY_MS)
      );
    }

    push(
      setTimeout(() => {
        setDone(true);
      }, TYPING_DELAY_MS + command.length * CHARACTER_DELAY_MS + (outputLines.length + 1) * LINE_DELAY_MS + SUCCESS_DELAY_MS)
    );

    return () => {
      timers.forEach((timer) => timer.clear());
    };
  }, [activeId]);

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

  const commandTokens = command.split(" ");
  const commandPrefix = command.slice(0, typed);
  const commandSuffix = command.slice(typed);
  const isTyping = !done;

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-[0_32px_80px_-40px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>

          <span className="font-mono text-xs text-neutral-500">
            terminal — zsh
          </span>
        </div>

        <button
          type="button"
          onClick={copy}
          aria-label="Copy install command"
          className="flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-xs text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-300" />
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

      <div className="flex items-center gap-1 border-b border-white/10 bg-white/[0.02] px-3 py-2">
        {managers.map((manager) => (
          <button
            key={manager.id}
            type="button"
            onClick={() => setActiveId(manager.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 font-mono text-xs transition-colors",
              manager.id === activeId
                ? "bg-white/10 text-white"
                : "text-neutral-500 hover:text-neutral-300"
            )}
          >
            {manager.label}
          </button>
        ))}
      </div>

      <div className="min-h-[264px] p-5 font-mono text-[13px] leading-7">
        <AnimatePresence mode="wait">
          {isTyping ? (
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
                      token === "ellora"
                        ? "text-orange-300"
                        : token === "add"
                          ? "text-sky-300"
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
    </div>
  );
}