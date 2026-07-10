import { cn } from "@/lib/cn";

interface CalloutProps {
  children: React.ReactNode;
  type?: "info" | "warning" | "success";
}

const variants = {
  info: "border-neutral-300 bg-neutral-50",
  warning: "border-yellow-300 bg-yellow-50",
  success: "border-green-300 bg-green-50",
};

export function Callout({
  children,
  type = "info",
}: CalloutProps) {
  return (
    <div
      className={cn(
        "my-6 rounded-2xl border p-5",
        variants[type]
      )}
    >
      <div className="text-[15px] leading-7">
        {children}
      </div>
    </div>
  );
}