"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Terminal } from "lucide-react";

import { cn } from "@/lib/cn";

import { terminalLines } from "./installation.constants";

const REVEAL_DELAY_MS = 480;
const TYPING_DELAY_MS = 420;
const CHARACTER_DELAY_MS = 32;

export function InstallationTerminal() {
  const [typed, setTyped] = useState("");
  const [typedDone, setTypedDone] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [copied, setCopied] = useState(false);

  const command = terminalLines[0]?.value ?? "";
  const resultLines = terminalLines.slice(1);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    const typingTimer = setTimeout(() => {
      let index = 0;

      intervalId = setInterval(() => {
        index += 1;
        setTyped(command.slice(0, index));

        if (index >= command.length) {
          clearInterval(intervalId);
          setTypedDone(true);
        }
      }, CHARACTER_DELAY_MS);
    }, REVEAL_DELAY_MS);

    return () => {
      clearTimeout(typingTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [command]);

  useEffect(() => {
    if (!typedDone) return;

    let index = 0;

    const intervalId = setInterval(() => {
      index += 1;
      setVisibleLines(index);

      if (index >= resultLines.length) {
        clearInterval(intervalId);
      }
    }, TYPING_DELAY_MS);

    return () => clearInterval(intervalId);
  }, [typedDone, resultLines.length]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable — fail silently.
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-neutral-900/10">
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <Terminal className="h-3.5 w-3.5" />
          <span className="font-mono">terminal — zsh</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy install command"
          className="text-neutral-500 transition-colors hover:text-neutral-200"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-400" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="min-h-[272px] px-6 py-6 font-mono text-sm leading-7">
        <div className="flex items-center gap-3">
          <span className="text-neutral-500">$</span>
          <span className="text-neutral-100">
            {typed}
<span
              className={cn(
                "ml-1 inline-block h-4 w-[7px] translate-y-[3px] bg-neutral-200",
                typedDone && "animate-pulse"
              )}
            />
          </span>
        </div>

        <AnimatePresence initial={false}>
          {resultLines.slice(0, visibleLines).map((line) => (
            <motion.div
              key={line.value}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                ease: "easeOut",
              }}
              className="flex items-center gap-3"
            >
              {line.type === "success" ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-green-400" />
                  <span className="text-neutral-100">
                    {line.value}
                  </span>
                </>
              ) : (
                <span className="text-neutral-500">
                  <span className="mr-3 text-neutral-600">·</span>
                  {line.value}
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}