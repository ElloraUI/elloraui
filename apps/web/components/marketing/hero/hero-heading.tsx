// hero-heading.tsx

import { heroContent } from "./hero.constants";

export function HeroHeading() {
  const { title, highlighted } = heroContent.heading;

  if (!highlighted) {
    return (
      <h1 className="display-xl max-w-5xl font-semibold tracking-tight">
        {title}
      </h1>
    );
  }

  const normal = title.replace(highlighted, "");

  return (
    <h1 className="display-xl max-w-5xl font-semibold tracking-tight">
      {normal}

      <span className="text-neutral-400">
        {highlighted}
      </span>
    </h1>
  );
}