import { heroContent } from "./hero.constants";

export function HeroStats() {
  return (
    <div className="mt-12 grid grid-cols-2 gap-6 border-t border-black/5 pt-8 md:grid-cols-4">
      {heroContent.stats.map((stat) => (
        <div key={stat.label}>
          <p className="text-lg font-semibold">
            {stat.value}
          </p>

          <p className="mt-1 text-sm text-neutral-500">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}