import { Container, Section, Stack } from "@/components/layout";

import { Reveal } from "../shared";
import { HeroContent } from "./hero-content";
import { HeroPreview } from "./hero-preview";
import { HeroStats } from "./hero-stats";

export function Hero() {
  return (
    <Section spacing="xl">
      <Container>
        <Stack gap="xl" className="items-center">
          <HeroContent />

          <Reveal delay={0.35} className="w-full">
            <HeroPreview />
          </Reveal>

          <HeroStats />
        </Stack>
      </Container>
    </Section>
  );
}