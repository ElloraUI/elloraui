"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

type CopyStatus = "idle" | "copied" | "error";

interface CopyCommandProps {
  command: string;
}

export function CopyCommand({ command }: CopyCommandProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  async function copyCommand() {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);

    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
      resetTimer.current = window.setTimeout(() => setStatus("idle"), 1500);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mt-2">
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={copyCommand}
        aria-label={`Copy install command: ${command}`}
        className="catalog-pressable h-11 w-full active:bg-soft"
      >
        <span className="inline-flex items-center gap-2">
          {status === "copied" ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          <span>{status === "copied" ? "Copied" : "Copy command"}</span>
        </span>
      </Button>

      <p aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Install command copied to clipboard."
          : status === "error"
            ? "Copy failed. Select the command above and copy it manually."
            : ""}
      </p>

      {status === "error" && (
        <p className="mt-2 text-xs leading-5 text-danger">
          Copy failed. Select the command above and copy it manually.
        </p>
      )}
    </div>
  );
}
