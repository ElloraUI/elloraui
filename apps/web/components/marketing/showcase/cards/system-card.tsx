import { ShowcaseCard } from "../showcase-card";
import { SystemArt } from "../art/system-art";

/** Wide light card: the design tokens behind every component. */
export function SystemCard() {
  return (
    <ShowcaseCard className="md:col-span-2" delay={0.1}>
      <div className="p-6 pb-4 sm:p-7 sm:pb-4">
        <h3 className="text-base font-medium tracking-tight">
          One system, every surface
        </h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
          Color, type, radius and spacing come from shared tokens, so a change
          in one place reaches every component.
        </p>
      </div>

      <div className="px-6 pb-6 sm:px-7 sm:pb-7">
        <SystemArt />
      </div>
    </ShowcaseCard>
  );
}