import { Container, Section } from "@/components/layout";

import { faqs } from "./faq.constants";
import { FAQItem } from "./faq-item";

export function FAQ() {
  return (
    <Section className="py-36">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-neutral-500">
            FAQ
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
            Frequently asked questions.
          </h2>

          <p className="mt-6 text-lg leading-8 text-neutral-600">
            Everything you need to know before integrating ElloraUI
            into your next project.
          </p>
        </div>

        <div className="mx-auto mt-20 max-w-4xl space-y-5">
          {faqs.map((faq) => (
            <FAQItem
              key={faq.question}
              faq={faq}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}