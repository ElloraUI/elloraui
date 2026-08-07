interface StepsProps {
  children: React.ReactNode;
}

export function Steps({
  children,
}: StepsProps) {
  return (
    <ol className="relative my-8 space-y-8 border-l border-line pl-6">
      {children}
    </ol>
  );
}