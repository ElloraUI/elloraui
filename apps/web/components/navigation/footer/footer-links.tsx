import Link from "next/link";

import { cn } from "@/lib/cn";

import { footerSections } from "./footer.constants";

export function FooterLinks() {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3 lg:grid-cols-5">
      {footerSections.map((section) => (
        <div key={section.title}>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
            {section.title}
          </h3>

          <ul className="space-y-3.5">
            {section.links.map((link) => (
              <li key={link.title} className="flex items-center gap-2">
                {link.soon ? (
                  <span className="flex items-center gap-2 text-sm text-neutral-400">
                    {link.title}
                    <span className="rounded-full border border-neutral-200 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400">
                      soon
                    </span>
                  </span>
                ) : (
                  <Link
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer" : undefined}
                    className={cn(
                      "text-sm text-neutral-600 transition-colors hover:text-neutral-950"
                    )}
                  >
                    {link.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}