interface DocsPageHeaderProps {
  title: string;
  description?: string;
}

export function DocsPageHeader({
  title,
  description,
}: DocsPageHeaderProps) {
  return (
    <header className="mb-10 space-y-3">
      <h1 className="text-display-md font-medium tracking-tight text-foreground">
        {title}
      </h1>

      {description && (
        <p className="max-w-3xl text-[17px] leading-[1.7] text-muted">
          {description}
        </p>
      )}
    </header>
  );
}