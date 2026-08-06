import { Reveal } from "../shared";
import { heroContent } from "./hero.constants";

export function HeroStats() {
  return (
    <div className="mt-8 grid w-full grid-cols-2 gap-x-6 gap-y-10 border-t border-black/5 pt-12 md:grid-cols-4">
      {heroContent.stats.map((stat, index) => (
        <Reveal key={stat.label} delay={0.4 + index * 0.06}>
          <p className="text-xl font-semibold tracking-tight sm:text-2xl">
            {stat.value}
          </p>

          <p className="mt-1.5 text-sm text-neutral-500">
            {stat.label}
          </p>
        </Reveal>
      ))}
    </div>
  );
}