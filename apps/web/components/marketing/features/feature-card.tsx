import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";

import type { FeatureCategory } from "./features.types";

interface FeatureCardProps {
  feature: FeatureCategory;
}

export function FeatureCard({
  feature,
}: FeatureCardProps) {
  const Icon = feature.icon;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-8",
        "transition-all duration-300",
        "hover:-translate-y-1 hover:border-black"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3 transition-transform duration-300 group-hover:rotate-6">
          <Icon className="h-6 w-6" />
        </div>

        <span className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-500">
          {feature.count}
        </span>
      </div>

      <div className="mt-10">
        <h3 className="text-xl font-semibold tracking-tight">
          {feature.title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-neutral-600">
          {feature.description}
        </p>
      </div>

      <ArrowUpRight
        className={cn(
          "absolute bottom-8 right-8 h-5 w-5 text-neutral-300",
          "transition-all duration-300",
          "group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-black"
        )}
      />
    </div>
  );
}