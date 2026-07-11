interface PreviewCodeProps {
  code: string;
}

export function PreviewCode({
  code,
}: PreviewCodeProps) {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-neutral-950 p-6 text-sm text-neutral-100">
      <code>{code}</code>
    </pre>
  );
}