import { Button } from "../shared";
import { heroContent } from "./hero.constants";

export function HeroActions() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      {heroContent.actions.map((action) => (
        <Button
          key={action.label}
          href={action.href}
          variant={action.variant}
          size="lg"
          arrow={action.variant === "primary"}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}