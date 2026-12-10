import { Logo } from "@/components/brand";

export default function Loading() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5">
      <Logo
        variant="mark"
        size="lg"
        className="animate-pulse motion-reduce:animate-none"
      />

      <p role="status" className="text-sm text-muted">
        Loading ElloraUI…
      </p>
    </main>
  );
}
