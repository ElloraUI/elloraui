import { FlowArt } from "../art/flow-art";
import { ShowcaseCard } from "../showcase-card";

export function FlowCard() {
  return (
    <ShowcaseCard tone="dark" className="min-h-[20rem]" delay={0.15}>
      <div className="p-6 pb-3 sm:p-7 sm:pb-3">
        <h3 className="text-base font-medium tracking-tight">
          From wireframe to ship
        </h3>
        <p className="mt-2 max-w-[18rem] text-sm leading-6 text-neutral-400">
          Sketch the flow, then build it with components that already match.
        </p>
      </div>

      <div className="relative min-h-[11rem] flex-1">
        <FlowArt className="absolute inset-0 h-full w-full" />
      </div>
    </ShowcaseCard>
  );
}