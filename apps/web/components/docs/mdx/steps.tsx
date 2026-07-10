interface StepsProps {
  children: React.ReactNode;
}

export function Steps({
  children,
}: StepsProps) {
  return (
    <ol className="my-8 space-y-8">
      {children}
    </ol>
  );
}