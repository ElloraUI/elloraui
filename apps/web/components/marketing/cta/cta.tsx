import { Container, Section } from "@/components/layout";

import { Reveal } from "../shared";
import { CTAContent } from "./cta-content";

export function CTA() {
  return (
    <Section spacing="lg">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-xl bg-neutral-950 px-6 py-24 text-center sm:px-16 md:py-32">
            <CTAContent />
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}