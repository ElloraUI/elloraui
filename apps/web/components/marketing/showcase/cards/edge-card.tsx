import { ShowcaseCard } from "../showcase-card";

/** A dotted globe drawn with CSS only, so there is no image to load. */
function DottedGlobe() {
  const dots =
    "radial-gradient(circle, rgb(96 165 250 / 0.9) 1px, transparent 1.5px)";
  const fade = "radial-gradient(circle at 32% 32%, #000 0%, transparent 74%)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-28 -right-20 h-[24rem] w-[24rem] rounded-full bg-neutral-950 shadow-2xl"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          backgroundImage: dots,
          backgroundSize: "11px 11px",
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      />

      {/* Highlighted region */}
      <span className="absolute left-[33%] top-[37%] flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500/70 motion-reduce:animate-none" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-blue-500" />
      </span>
    </div>
  );
}

export function EdgeCard() {
  return (
    <ShowcaseCard className="min-h-[20rem]" delay={0.05}>
      <div className="relative z-10 p-6">
        <h3 className="text-base font-medium tracking-tight">
          Hosting over the edge
        </h3>
        <p className="mt-2 max-w-[17rem] text-sm leading-6 text-muted">
          Components that stay light enough to run close to your users, in
          every region you deploy to.
        </p>
      </div>

      <DottedGlobe />
    </ShowcaseCard>
  );
}