import { DashboardArt } from "../art/dashboard-art";
import { ShowcaseCard } from "../showcase-card";

/** Large dark card: a dashboard built from ElloraUI components. */
export function PreviewCard() {
  return (
    <ShowcaseCard
      tone="dark"
      className="min-h-[30rem] md:col-span-2 lg:row-span-2"
    >
      <div className="p-6 pb-5 sm:px-8 sm:pt-8">
        <h3 className="text-base font-medium tracking-tight">
          Dashboards, ready to ship
        </h3>
        <p className="mt-1.5 max-w-md text-sm leading-6 text-neutral-400">
          Charts, stats and lists composed from the same components you copy
          into your own app.
        </p>
      </div>

      <div className="relative ml-6 min-h-[16rem] flex-1 overflow-hidden rounded-tl-xl border-l border-t border-white/10 sm:ml-8">
        <DashboardArt className="absolute inset-0 h-full w-full" />
      </div>
    </ShowcaseCard>
  );
}