import { SectionBadge } from "../shared";
import { CTAActions } from "./cta-actions";

export function CTAContent() {
  return (
    <div className="relative mx-auto max-w-4xl">
      <SectionBadge className="text-neutral-400">
        Get Started
      </SectionBadge>

      <h2 className="mx-auto mt-8 max-w-3xl text-balance text-4xl font-semibold tracking-[-0.025em] text-white sm:text-5xl md:text-6xl">
        Build beautiful interfaces, without starting from scratch.
      </h2>

      <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-neutral-400">
        Copy production-ready React components, customize every detail, and
        ship faster. Complete ownership of your UI, zero runtime
        dependencies, and a modern developer experience.
      </p>

      <CTAActions />

      <p className="mt-12 text-xs font-medium uppercase tracking-[0.28em] text-neutral-600">
        MIT licensed · No runtime dependencies · TypeScript
      </p>
    </div>
  );
}