import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { installationFeatures } from "./installation.constants";

export function InstallationContent() {
  return (
    <div className="max-w-xl">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-neutral-500">
        Installation
      </p>

      <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
        Install components in seconds.
      </h2>

      <p className="mt-6 text-lg leading-8 text-neutral-600">
        ElloraUI installs beautiful React components directly into your
        project. No runtime dependencies. No unnecessary abstractions.
        Just clean, production-ready code you own.
      </p>

      <div className="mt-10 space-y-5">
        {installationFeatures.map((feature) => (
          <div
            key={feature.title}
            className="flex items-start gap-4"
          >
            <div className="mt-1 rounded-full border border-neutral-200 p-1">
              <Check className="h-3.5 w-3.5" />
            </div>

            <div>
              <h3 className="font-medium">
                {feature.title}
              </h3>

              <p className="mt-1 text-sm leading-6 text-neutral-600">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <Link
        href="/docs/installation"
        className="mt-10 inline-flex items-center gap-2 rounded-xl border border-black bg-black px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
      >
        Read Installation Guide

        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}