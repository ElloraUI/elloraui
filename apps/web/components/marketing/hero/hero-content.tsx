import { Stack } from "@/components/layout";

import { Reveal } from "../shared";
import { HeroActions } from "./hero-actions";
import { HeroBadge } from "./hero-badge";
import { HeroDescription } from "./hero-description";
import { HeroHeading } from "./hero-heading";

export function HeroContent() {
  return (
    <Stack
      gap="lg"
      className="mx-auto max-w-5xl items-center text-center"
    >
      <Reveal delay={0}>
        <HeroBadge />
      </Reveal>

      <Reveal delay={0.08}>
        <HeroHeading />
      </Reveal>

      <Reveal delay={0.16}>
        <HeroDescription />
      </Reveal>

      <Reveal delay={0.24} className="mt-2">
        <HeroActions />
      </Reveal>
    </Stack>
  );
}