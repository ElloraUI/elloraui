import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";
import { InstallTerminal } from "./install-terminal";

const points = [
  {
    title: "Your code, your repo",
    description:
      "The component lands in your source tree as readable code you own. No package to version, nothing to maintain.",
  },
  {
    title: "Zero runtime dependencies",
    description:
      "Nothing new ships into your bundle. What you add is what you get — nothing hidden underneath.",
  },
  {
    title: "Registry-resolved",
    description:
      "Dependencies are fetched, pinned and versioned for you by the registry at install time.",
  },
  {
    title: "Strict TypeScript",
    description:
      "Every entry is typed and checked before it reaches your editor. If it installs, it compiles.",
  },
];

export function Installation() {
  return (
    <Section spacing="lg" id="install" className="scroll-mt-24">
      <Container size="xl">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeader
              badge="Installation"
              align="left"
              title={
                <>
                  One command. It&apos;s{" "}
                  <span className="font-serif italic text-neutral-950">
                    yours
                  </span>{" "}
                  forever.
                </>
              }
              description="ElloraUI does not ship a runtime package. The CLI resolves the registry, writes real source into your project and gets out of the way. What remains is code you can read, edit and trust."
            />

            <div className="mt-10 space-y-6">
              {points.map((point, index) => (
                <Reveal key={point.title} delay={index * 0.06}>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white font-mono text-[11px] text-neutral-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="text-sm font-semibold tracking-tight text-neutral-950">
                        {point.title}
                      </h3>
                      <p className="mt-1.5 max-w-md text-sm leading-6 text-neutral-500">
                        {point.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <Reveal
            delay={0.1}
            className="lg:col-span-7 lg:-mr-8 xl:-mr-16"
          >
            <InstallTerminal />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}