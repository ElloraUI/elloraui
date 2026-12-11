import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@elloraui/ui";
import { ArrowUpRight } from "lucide-react";

import { Container, Section } from "@/components/layout";

import { faqItems } from "./faq.constants";

export function FAQ() {
  return (
    <Section
      id="faq"
      spacing="lg"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 border-t border-line"
    >
      <Container size="xl">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 xl:gap-24">
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />

              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                FAQ
              </span>
            </div>

            <h2
              id="faq-heading"
              className="mt-7 text-balance text-display-md font-medium leading-[1.04] tracking-[-0.045em] text-foreground"
            >
              Questions,
              <br />
              <span className="text-muted">answered.</span>
            </h2>

            <p className="mt-6 max-w-md text-[15px] leading-[1.85] text-muted sm:text-base">
              A closer look at the components themselves, how installation and
              customization work, and what&apos;s coming with Pro.
            </p>

            <div className="mt-10 border-t border-line pt-5">
              <Link
                href="/docs"
                className="group inline-flex items-center gap-2 text-sm font-medium text-foreground"
              >
                Read the documentation
                <ArrowUpRight className="size-4 text-faint transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <div className="border-y border-line">
              <Accordion
                type="single"
                collapsible
                defaultValue={faqItems[0]?.id}
                className="rounded-none border-0 bg-transparent"
              >
                {faqItems.map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger className="gap-6 px-0 py-5 text-[15px] leading-6 sm:py-6 sm:text-base">
                      {item.question}
                    </AccordionTrigger>

                    <AccordionContent className="max-w-[58ch] px-0 pb-6 pt-0 text-[14px] leading-[1.75] sm:text-[15px]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
