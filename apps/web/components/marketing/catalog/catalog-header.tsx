interface CatalogHeaderProps {
  total: number;
  categories: number;
}

export function CatalogHeader({ total, categories }: CatalogHeaderProps) {
  return (
    <header className="grid gap-4 border-b border-line pb-8 pt-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-12 lg:pb-10 lg:pt-12">
      <div>
        <h1 className="text-3xl font-medium tracking-[-0.03em] text-foreground">
          Components
        </h1>
        <p className="mt-2 text-sm text-muted">
          {total} components in {categories} categories.
        </p>
      </div>

      <p className="max-w-[36ch] text-sm leading-6 text-muted lg:justify-self-end">
        ElloraUI is a set of typed React components with keyboard behavior,
        visible focus, and documentation for every state.
      </p>
    </header>
  );
}
