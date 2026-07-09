import { Container, Section, Stack } from "@/components/layout";

import { HeroActions } from "./hero-actions";
import { HeroBadge } from "./hero-badge";
import { HeroDescription } from "./hero-description";
import { HeroHeading } from "./hero-heading";
import { HeroPreview } from "./hero-preview";
import { HeroStats } from "./hero-stats";

export function Hero() {
  return (
    <Section spacing="xl">
      <Container>
        <Stack gap="xl" className="items-center text-center">
          <HeroBadge />

          <HeroHeading />

          <HeroDescription />

          <HeroActions />

          <HeroPreview />

          <HeroStats />
        </Stack>
      </Container>
    </Section>
  );
}