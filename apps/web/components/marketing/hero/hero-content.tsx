import { Stack } from "@/components/layout";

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
      <HeroBadge />

      <HeroHeading />

      <HeroDescription />

      <HeroActions />
    </Stack>
  );
}