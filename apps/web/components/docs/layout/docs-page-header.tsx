import { Badge } from "@/components/ui/badge";

interface DocsPageHeaderProps {
  title: string;
  description?: string;
  category?: string;
  tier?: "free" | "pro";
}

export function DocsPageHeader({
  title,
  description,
  category,
  tier,
}: DocsPageHeaderProps) {
  return (
    <header className="mb-10 space-y-4">
      {(category || tier) && (
        <div className="flex items-center gap-2">
          {category && (
            <Badge variant="neutral" className="uppercase tracking-[0.12em]">
              {category}
            </Badge>
          )}

          {tier === "free" && <Badge variant="outline">Free</Badge>}

          {tier === "pro" && <Badge className="bg-accent text-accent-foreground">Pro</Badge>}
        </div>
      )}

      <h1 className="text-display-md font-medium tracking-tight text-foreground">
        {title}
      </h1>

      {description && (
        <p className="max-w-2xl text-[17px] leading-[1.75] text-muted">
          {description}
        </p>
      )}
    </header>
  );
}