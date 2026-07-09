import { heroContent } from "./hero.constants";

export function HeroDescription() {
  return (
    <p className="body-lg max-w-2xl">
      {heroContent.description}
    </p>
  );
}