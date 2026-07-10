import { Container, Section } from "@/components/layout";

import { InstallationContent } from "./installation-content";
import { InstallationTerminal } from "./installation-terminal";

export function Installation() {
  return (
    <Section className="py-36">
      <Container>
        <div className="grid items-center gap-24 lg:grid-cols-2">
          <InstallationContent />
          <InstallationTerminal />
        </div>
      </Container>
    </Section>
  );
}