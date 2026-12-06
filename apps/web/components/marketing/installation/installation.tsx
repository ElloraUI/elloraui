import { Container, Section } from "@/components/layout";

import { CodePane, Reveal, SectionHeader } from "../shared";
import { InstallTerminal } from "./install-terminal";

const points = [
  {
    title: "Two ways in",
    description:
      "Install @elloraui/ui as a versioned dependency, or run the CLI to copy readable TypeScript into your repository.",
  },
  {
    title: "No proprietary runtime",
    description:
      "Plain React components and a small token layer. No provider, no proprietary runtime, nothing to unmount.",
  },
  {
    title: "Registry-resolved",
    description:
      "The CLI resolves each component and its shared helpers from the registry, writes them once and gets out of the way.",
  },
  {
    title: "Strict TypeScript",
    description:
      "Every entry is typed and checked before it reaches your editor. If it installs, it compiles.",
  },
];

const usage = `import { Button } from "@/components/ui/button";

export function DeployButton() {
  return (
    <Button onClick={deploy}>
      Deploy project
    </Button>
  );
}`;

export function Installation() {
  return (
    <Section spacing="lg" id="install" className="scroll-mt-24 border-t border-line">
      <Container size="xl">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeader
              badge="Developer experience"
              align="left"
              title={
                <>
                  Install it. Or{" "}
                  <span className="italic text-foreground">own</span> it.
                </>
              }
              description="Use @elloraui/ui as a package, or run the CLI to write real source into your project. Both paths share the same components and tokens — the choice is about ownership, not features."
            />

            <div className="mt-10 space-y-6">
              {points.map((point, index) => (
                <Reveal key={point.title} delay={index * 0.06}>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface font-mono text-[11px] text-faint">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="text-sm font-medium tracking-tight text-foreground">
                        {point.title}
                      </h3>
                      <p className="mt-1.5 max-w-md text-sm leading-6 text-muted">
                        {point.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <InstallTerminal />

            <div className="mt-4 overflow-hidden rounded-xl border border-line bg-code text-code-foreground shadow-[0_24px_60px_-48px_rgba(10,10,11,0.2)]">
              <CodePane
                title="app/dashboard/page.tsx"
                code={usage}
                bodyClassName="max-h-[240px] overflow-y-auto"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
