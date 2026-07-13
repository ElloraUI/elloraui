interface DocsPageHeaderProps {
  title: string;
  description: string;
}

export function DocsPageHeader({
  title,
  description,
}: DocsPageHeaderProps) {
  return (
    <header className="mb-10 space-y-4">
      <h1 className="text-4xl font-bold tracking-tight">
        {title}
      </h1>

      <p className="max-w-3xl text-lg text-neutral-600">
        {description}
      </p>
    </header>
  );
}