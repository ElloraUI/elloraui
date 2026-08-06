import { Reveal } from "../shared";
import { Button } from "../shared/button";
import { installationFeatures } from "./installation.constants";

export function InstallationContent() {
  return (
    <Reveal>
      <h3 className="text-2xl font-semibold tracking-[-0.02em]">
        Everything, right in your codebase.
      </h3>

      <p className="mt-4 max-w-lg leading-7 text-neutral-600">
        Components are added one at a time, straight from the registry. The
        source lands in your project, so you own every line and can change
        anything without fighting a dependency.
      </p>

      <ul className="mt-12 divide-y divide-neutral-200">
        {installationFeatures.map((feature, index) => (
          <li
            key={feature.title}
            className="flex items-start gap-6 py-6"
          >
            <span className="pt-0.5 font-mono text-sm tabular-nums text-neutral-400">
              {String(index + 1).padStart(2, "0")}
            </span>

            <div>
              <h4 className="font-medium tracking-tight">
                {feature.title}
              </h4>

              <p className="mt-1.5 text-sm leading-6 text-neutral-600">
                {feature.description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <Button
        href="/docs/getting-started/installation"
        arrow
        className="mt-10"
      >
        Read the installation guide
      </Button>
    </Reveal>
  );
}