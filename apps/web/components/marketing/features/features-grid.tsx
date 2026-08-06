import { Reveal } from "../shared";
import { FeatureCard } from "./feature-card";
import { featureCategories } from "./features.constants";

export function FeaturesGrid() {
  return (
    <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 md:grid-cols-2">
      {featureCategories.map((feature, index) => (
        <Reveal
          key={feature.title}
          delay={Math.min((index % 4) * 0.05, 0.25)}
          className="h-full"
        >
          <FeatureCard feature={feature} />
        </Reveal>
      ))}
    </div>
  );
}