"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { highlight } from "./syntax";

interface CodePaneProps {
  title: string;
  code: string;
  className?: string;
  bodyClassName?: string;
}

export function CodePane({
  title,
  code,
  className,
  bodyClassName,
}: CodePaneProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-5 py-3">
        <span className="font-mono text-xs text-neutral-400">{title}</span>

        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${title}`}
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

      <pre
        className={`overflow-x-auto p-5 font-mono text-[13px] leading-6 text-zinc-200 ${bodyClassName ?? ""}`}
      >
        {highlight(code)}
      </pre>
    </div>
  );
}