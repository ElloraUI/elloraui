import { Container, Section } from "@/components/layout";
import { Button, Reveal } from "@/components/marketing/shared";

interface ComingSoonProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function ComingSoon({
  eyebrow,
  title,
  description,
}: ComingSoonProps) {
  return (
    <Section spacing="xl">
      <Container size="md">
        <Reveal className="mx-auto max-w-xl pt-16 text-center sm:pt-24">
          <p className="flex items-center justify-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            {eyebrow}
          </p>

          <h1 className="mt-7 text-balance text-display-lg font-medium leading-[1.02] text-foreground">
            {title}
          </h1>

          <p className="mx-auto mt-6 max-w-md text-[17px] leading-[1.75] text-muted">
            {description}
          </p>

          <div className="mt-10">
            <Button href="/" variant="primary" size="lg">
              Back to home
            </Button>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}