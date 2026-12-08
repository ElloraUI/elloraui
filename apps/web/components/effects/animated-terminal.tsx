"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

type Tone = "default" | "muted" | "success" | "danger";

export interface AnimatedTerminalLine {
  command?: string;
  output?: string;
  tone?: Tone;
}

export interface AnimatedTerminalProps {
  lines: readonly AnimatedTerminalLine[];
  title?: string;
  prompt?: string;
  className?: string;
  autoPlay?: boolean;
  ariaLabel?: string;
}

interface Frame {
  line: number;
  chars: number;
}

const CHARACTER_DELAY_MS = 26;
const COMMAND_PAUSE_MS = 420;
const OUTPUT_DELAY_MS = 180;
const START_DELAY_MS = 300;

const toneClasses: Record<Tone, string> = {
  default: "text-neutral-400",
  muted: "text-neutral-500",
  success: "text-emerald-300",
  danger: "text-red-300",
};

function TerminalLine({
  line,
  prompt,
  cursor = false,
  typed,
}: {
  line: AnimatedTerminalLine;
  prompt: string;
  cursor?: boolean;
  typed?: string;
}) {
  if (typeof line.command === "string") {
    return (
      <div className="flex min-h-6 items-start gap-2.5">
        <span aria-hidden="true" className="shrink-0 text-neutral-500">
          {prompt}
        </span>
        <span className="break-all text-zinc-200">
          {typed ?? line.command}
          {cursor && (
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-4 w-[7px] animate-pulse bg-neutral-300 align-middle"
            />
          )}
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-6 items-start gap-2.5">
      <span aria-hidden="true" className="shrink-0 text-neutral-600">
        ▸
      </span>
      <span className={cn("break-words", toneClasses[line.tone ?? "default"])}>
        {line.output}
      </span>
    </div>
  );
}

/**
 * A typed terminal transcript. It renders the full text in the DOM for assistive
 * technology, types only when motion is allowed, and swaps to a complete static
 * transcript under `prefers-reduced-motion`.
 */
export function AnimatedTerminal({
  lines,
  title = "terminal — zsh",
  prompt = "~",
  className,
  autoPlay = true,
  ariaLabel = "Terminal transcript",
}: AnimatedTerminalProps) {
  const [frame, setFrame] = useState<Frame>(() =>
    autoPlay ? { line: 0, chars: 0 } : { line: lines.length, chars: 0 }
  );

  useEffect(() => {
    if (!autoPlay) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = START_DELAY_MS;

    lines.forEach((line, index) => {
      if (typeof line.command === "string") {
        for (let chars = 1; chars <= line.command.length; chars += 1) {
          const at = elapsed + chars * CHARACTER_DELAY_MS;
          timers.push(
            window.setTimeout(() => setFrame({ line: index, chars }), at)
          );
        }

        elapsed += line.command.length * CHARACTER_DELAY_MS + COMMAND_PAUSE_MS;
        timers.push(
          window.setTimeout(
            () => setFrame({ line: index + 1, chars: 0 }),
            elapsed
          )
        );
      } else {
        elapsed += OUTPUT_DELAY_MS;
        timers.push(
          window.setTimeout(
            () => setFrame({ line: index + 1, chars: 0 }),
            elapsed
          )
        );
      }
    });

    return () => timers.forEach((timer) => clearTimeout(timer));
    // `lines` is expected to be a stable module-level array.
  }, [autoPlay, lines]);

  const completed = lines.slice(0, frame.line);
  const current = frame.line < lines.length ? lines[frame.line] : undefined;
  const typed = current?.command
    ? current.command.slice(0, frame.chars)
    : undefined;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-code shadow-[0_24px_70px_-40px_rgba(0,0,0,0.45)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/10" />
          </div>
          <span className="font-mono text-[11px] text-neutral-500">{title}</span>
        </div>
      </div>

      <div className="sr-only">
        {lines.map((line, index) => (
          <p key={index}>
            {typeof line.command === "string"
              ? `Command: ${line.command}`
              : `Output: ${line.output ?? ""}`}
          </p>
        ))}
      </div>

      {/* Static transcript for reduced motion. */}
      <div
        aria-hidden="true"
        className="hidden min-h-[220px] space-y-2 p-5 font-mono text-[13px] leading-6 motion-reduce:block"
      >
        {lines.map((line, index) => (
          <TerminalLine key={index} line={line} prompt={prompt} />
        ))}
      </div>

      {/* Animated transcript. */}
      <div
        aria-hidden="true"
        className="min-h-[220px] space-y-2 p-5 font-mono text-[13px] leading-6 motion-reduce:hidden"
      >
        {completed.map((line, index) => (
          <TerminalLine key={index} line={line} prompt={prompt} />
        ))}

        {current?.command && (
          <TerminalLine
            line={current}
            prompt={prompt}
            typed={typed}
            cursor
          />
        )}
      </div>
    </div>
  );
}
