import Link from "next/link";

export function DocsPageFooter() {
  return (
    <footer className="mt-20 flex items-center justify-between border-t border-neutral-200 pt-10">
      <Link
        href="/docs/installation"
        className="text-sm font-medium text-neutral-500 transition hover:text-black"
      >
        ← Previous
      </Link>

      <Link
        href="/docs/cli"
        className="text-sm font-medium text-neutral-500 transition hover:text-black"
      >
        Next →
      </Link>
    </footer>
  );
}