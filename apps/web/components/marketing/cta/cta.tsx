import { Container, Section } from "@/components/layout";

import { CTAContent } from "./cta-content";

export function CTA() {
  return (
    <Section className="py-40">
      <Container>
        <div className="overflow-hidden rounded-[40px] border border-neutral-200 bg-neutral-50 px-8 py-24 md:px-20">
          <CTAContent />
        </div>
      </Container>
    </Section>
  );
}