"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import type { CopyButtonProps } from "./code.types";

export function CopyButton({
  value,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  }

  return (
    <button
      onClick={handleCopy}
      className="rounded-lg p-2 transition hover:bg-neutral-800"
      aria-label="Copy code"
    >
      {copied ? (
        <Check className="h-4 w-4 text-green-400" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </button>
  );
}