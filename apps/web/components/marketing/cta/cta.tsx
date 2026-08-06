import { Button, Reveal } from "../shared";
import { Container, Section } from "@/components/layout";

export function CTA() {
  return (
    <Section spacing="lg">
      <Container size="xl">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-neutral-950 px-8 py-20 text-center sm:px-12 sm:py-28">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.35]"
              style={{
                background:
                  "radial-gradient(640px 320px at 50% 0%, rgba(249,115,22,0.14), transparent 70%)",
              }}
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-2xl">
              <p className="flex items-center justify-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Everything is free
              </p>

              <h2 className="mt-7 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl md:text-[3.5rem]">
                Start with one{" "}
                <span className="font-serif italic text-orange-400">
                  button.
                </span>
              </h2>

              <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-neutral-400">
                Copy a component, and a button in your project becomes the
                first decision you own. The rest of the catalog is waiting.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Button
                  href="/docs/getting-started/installation"
                  variant="accent"
                  size="lg"
                  arrow
                >
                  Install the component
                </Button>

                <Button
                  href="/docs"
                  variant="inverse"
                  size="lg"
                >
                  Read the documentation
                </Button>
              </div>

              <p className="mt-9 font-mono text-[13px] text-neutral-500">
                pnpm dlx ellora add button · no account · no payment · yours to keep
              </p>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}