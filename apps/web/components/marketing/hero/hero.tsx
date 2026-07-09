import { Container, Section, Stack } from "@/components/layout";

import { HeroContent } from "./hero-content";
import { HeroPreview } from "./hero-preview";
import { HeroStats } from "./hero-stats";

export function Hero() {
  return (
    <Section spacing="xl">
      <Container>
        <Stack gap="xl">
          <HeroContent />

          <HeroPreview />

          <HeroStats />
        </Stack>
      </Container>
    </Section>
  );
}