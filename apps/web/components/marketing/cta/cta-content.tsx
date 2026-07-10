import { CTAActions } from "./cta-actions";

export function CTAContent() {
  return (
    <div className="mx-auto max-w-4xl text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-neutral-500">
        Get Started
      </p>

      <h2 className="mt-5 text-5xl font-semibold tracking-tight md:text-6xl">
        Build beautiful interfaces,
        <br />
        without starting from scratch.
      </h2>

      <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-neutral-600">
        Copy production-ready React components, customize every detail,
        and ship faster. ElloraUI gives you complete ownership of your UI,
        with zero runtime dependencies and a modern developer experience.
      </p>

      <CTAActions />
    </div>
  );
}