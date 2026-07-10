import Link from "next/link";

import { footerSections } from "./footer.constants";

export function FooterLinks() {
  return (
    <div className="grid grid-cols-2 gap-10 md:grid-cols-3">
      {footerSections.map((section) => (
        <div key={section.title}>
          <h3 className="mb-4 text-sm font-semibold">
            {section.title}
          </h3>

          <ul className="space-y-3">
            {section.links.map((link) => (
              <li key={link.title}>
                <Link
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noreferrer" : undefined}
                  className="text-sm text-neutral-600 transition-colors hover:text-black"
                >
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}