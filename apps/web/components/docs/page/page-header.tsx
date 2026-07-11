interface DocsPageHeaderProps {
  title: string;
  description: string;
}

export function DocsPageHeader({
  title,
  description,
}: DocsPageHeaderProps) {
  return (
    <header className="mb-14">
      <h1 className="text-5xl font-bold tracking-tight">
        {title}
      </h1>

      <p className="mt-4 max-w-3xl text-lg leading-8 text-neutral-600">
        {description}
      </p>
    </header>
  );
}