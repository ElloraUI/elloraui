import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { SectionHeader } from "../shared";
import { ShowcaseGallery } from "./showcase-gallery";

export function Showcase() {
  return (
    <Section spacing="lg" id="components" className="scroll-mt-24">
      <Container size="xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            badge="Components"
            size="lg"
            title={
              <>
                It matters how a{" "}
                <span className="font-serif italic">button</span> feels.
              </>
            }
            description="Timing, contrast, focus states, weight. The small decisions decide whether software feels considered. These are real ElloraUI components — rendered live, in your browser."
          />

          <Link
            href="/docs"
            className="group inline-flex shrink-0 items-center gap-2 pb-1 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            Browse the full catalog
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-14">
          <ShowcaseGallery />
        </div>
      </Container>
    </Section>
  );
}