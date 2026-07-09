import { Preview } from "@/components/preview";

export function HeroPreview() {
  return (
    <Preview title="Button.tsx" className="mt-10">
      <div className="flex flex-col items-center gap-6">
        <button
          type="button"
          className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          Get Started
        </button>

        <p className="max-w-md text-center text-sm text-neutral-500">
          This live preview will showcase real ElloraUI components. As the
          library grows, every featured component will be rendered here instead
          of static screenshots.
        </p>
      </div>
    </Preview>
  );
}