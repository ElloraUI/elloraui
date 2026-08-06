import { heroContent } from "./hero.constants";

export function HeroHeading() {
  const { title, highlighted } = heroContent.heading;

  if (!highlighted) {
    return (
      <h1 className="display-hero text-balance max-w-5xl">
        {title}
      </h1>
    );
  }

  const normal = title.replace(highlighted, "");

  return (
    <h1 className="display-hero text-balance max-w-5xl">
      {normal}

      <span className="font-serif font-medium italic tracking-normal text-neutral-500">
        {highlighted}
      </span>
    </h1>
  );
}