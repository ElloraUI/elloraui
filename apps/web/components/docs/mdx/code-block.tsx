interface CodeBlockProps {
  children: React.ReactNode;
}

export function CodeBlock({
  children,
}: CodeBlockProps) {
  return (
    <pre className="my-8 overflow-x-auto rounded-2xl bg-neutral-950 p-6 text-sm text-neutral-100">
      <code>{children}</code>
    </pre>
  );
}