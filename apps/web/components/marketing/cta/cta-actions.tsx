import { Button } from "../shared";

import { ctaActions } from "./cta.constants";

export function CTAActions() {
  return (
    <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
      {ctaActions.map((action) => (
        <Button
          key={action.label}
          href={action.href}
          variant={action.variant}
          size="lg"
          arrow={action.variant === "accent"}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}