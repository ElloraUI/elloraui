"use client";

const tocItems = [
  "Introduction",
  "Installation",
  "Usage",
  "Examples",
];

export function DocsTOC() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
          On this page
        </h3>

        <nav className="mt-5">
          <ul className="space-y-3">
            {tocItems.map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                  className="block text-sm text-neutral-500 transition-colors hover:text-black"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="rounded-2xl bg-neutral-50 p-5">
        <p className="text-sm font-medium text-neutral-900">
          Found an issue?
        </p>

        <p className="mt-2 text-sm leading-6 text-neutral-500">
          Help improve this page by contributing on GitHub.
        </p>
      </div>
    </div>
  );
}