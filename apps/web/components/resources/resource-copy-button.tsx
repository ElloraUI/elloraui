"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ResourceCopyButtonProps {
  title: string;
  description: string;
}

type CopyStatus = "idle" | "copied" | "error";

const labels: Record<CopyStatus, string> = {
  idle: "Copy article",
  copied: "Copied",
  error: "Copy failed",
};

export function ResourceCopyButton({
  title,
  description,
}: ResourceCopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      setStatus("error");
      return;
    }

    const body = document.querySelector<HTMLElement>("[data-resource-body]");
    const text = [`# ${title}`, description, body?.innerText ?? ""]
      .filter((part) => part.trim().length > 0)
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => setStatus("idle"), 2000);
  }

  const Icon = status === "copied" ? Check : Copy;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-[13px] font-medium text-foreground transition-colors duration-fast ease-out hover:bg-soft focus-visible:outline-offset-2"
    >
      <Icon
        className={
          status === "error"
            ? "size-3.5 text-danger"
            : "size-3.5 text-muted"
        }
        aria-hidden="true"
      />
      <span aria-live="polite">{labels[status]}</span>
    </button>
  );
}
