import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";
import { InstallationContent } from "./installation-content";
import { InstallationTerminal } from "./installation-terminal";

export function Installation() {
  return (
    <Section spacing="lg">
      <Container>
        <SectionHeader
          badge="Installation"
          title="Install components in seconds."
          description="ElloraUI installs beautiful React components directly into your project. No runtime dependencies. No build step. Just clean, production-ready code you own."
        />

        <div className="mt-16 grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <InstallationContent />

          <Reveal delay={0.15}>
            <InstallationTerminal />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}