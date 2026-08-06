import { ArrowUpRight } from "lucide-react";

import type { FeatureCategory } from "./features.types";

interface FeatureCardProps {
  feature: FeatureCategory;
}

export function FeatureCard({
  feature,
}: FeatureCardProps) {
  const Icon = feature.icon;

  return (
    <div className="group relative flex h-full items-start gap-5 bg-white p-6 transition-colors duration-300 hover:bg-neutral-50 sm:p-8">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 transition-colors duration-300 group-hover:border-black">
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-medium tracking-tight text-neutral-950">
            {feature.title}
          </h3>

          <span className="shrink-0 font-mono text-xs tabular-nums text-neutral-400">
            {feature.count}
          </span>
        </div>

        <p className="mt-1.5 text-sm leading-6 text-neutral-600">
          {feature.description}
        </p>
      </div>

      <ArrowUpRight className="absolute right-6 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1 text-neutral-400 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
    </div>
  );
}