import { Container, Section } from "@/components/layout";

import { Reveal, SectionHeader } from "../shared";
import { FAQItem } from "./faq-item";
import { faqs } from "./faq.constants";

export function FAQ() {
  return (
    <Section spacing="lg">
      <Container>
        <SectionHeader
          badge="FAQ"
          title="Frequently asked questions."
          description="Everything you need to know before integrating ElloraUI into your next project."
        />

        <Reveal
          delay={0.1}
          className="mx-auto mt-14 max-w-3xl"
        >
          <ul className="divide-y divide-neutral-200">
            {faqs.map((faq) => (
              <FAQItem
                key={faq.question}
                faq={faq}
              />
            ))}
          </ul>
        </Reveal>
      </Container>
    </Section>
  );
}