import { featureCategories } from "./features.constants";
import { FeatureCard } from "./feature-card";

export function FeaturesGrid() {
  return (
    <div className="mt-20 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {featureCategories.map((feature) => (
        <FeatureCard
          key={feature.title}
          feature={feature}
        />
      ))}
    </div>
  );
}