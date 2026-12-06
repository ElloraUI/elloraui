import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container, Section } from "@/components/layout";

import { SectionHeader } from "../shared";
import { ComponentWorkbench } from "./playground-workbench";

export function Playground() {
  return (
    <Section spacing="lg" id="playground" className="scroll-mt-24 border-t border-line">
      <Container size="xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            badge="Playground"
            title={
              <>
                Try the components.
                <br />
                <span className="italic">Not a screenshot.</span>
              </>
            }
            description="Every control below maps to a real prop on a real component. Change a variant, type into the field, toggle the switch — then copy the example and own it."
          />

          <Link
            href="/components"
            className="group inline-flex shrink-0 items-center gap-2 pb-1 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Browse all components
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-12">
          <ComponentWorkbench />
        </div>

        <p className="mt-4 font-mono text-[11px] text-faint">
          Rendered live with the same source that ships in the registry. No
          mocks, no static images.
        </p>
      </Container>
    </Section>
  );
}
