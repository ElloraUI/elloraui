import { AlertTriangle, CircleHelp, Info, Lightbulb } from "lucide-react";

import { cn } from "@/lib/cn";

interface CalloutProps {
  children: React.ReactNode;
  type?: "info" | "note" | "tip" | "warning";
}

const styles = {
  info: {
    icon: Info,
    label: "Info",
    className: "border-line bg-soft",
    iconClass: "text-faint",
  },
  note: {
    icon: CircleHelp,
    label: "Note",
    className: "border-line bg-soft",
    iconClass: "text-faint",
  },
  tip: {
    icon: Lightbulb,
    label: "Tip",
    className: "border-line bg-soft",
    iconClass: "text-foreground",
  },
  warning: {
    icon: AlertTriangle,
    label: "Warning",
    className: "border-line-strong bg-soft",
    iconClass: "text-foreground",
  },
};

export function Callout({
  children,
  type = "info",
}: CalloutProps) {
  const style = styles[type];
  const Icon = style.icon;

  return (
    <aside
      className={cn(
        "my-6 flex gap-3.5 rounded-xl border p-5",
        style.className
      )}
    >
      <Icon
        className={cn("mt-0.5 h-[18px] w-[18px] shrink-0", style.icon)}
      />

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-faint">
          {style.label}
        </p>
        <div className="mt-1.5 text-[15px] leading-7 text-muted [&_p]:my-1.5 [&_a]:text-foreground [&_a]:underline">
          {children}
        </div>
      </div>
    </aside>
  );
}