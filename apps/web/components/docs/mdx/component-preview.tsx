interface ComponentPreviewProps {
  children: React.ReactNode;
}

export function ComponentPreview({
  children,
}: ComponentPreviewProps) {
  return (
    <div className="my-8 rounded-3xl border border-neutral-200 bg-white p-10">
      {children}
    </div>
  );
}