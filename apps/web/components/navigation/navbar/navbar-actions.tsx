import Link from "next/link";

import { navbarActions } from "./navbar.constants";

export function NavbarActions() {
  return (
    <div className="hidden items-center gap-2 lg:flex">
      {navbarActions.map((action) => {
        const Icon = action.icon;

        return (
          <Link
            key={action.label}
            href={action.href}
            target={action.external ? "_blank" : undefined}
            rel={action.external ? "noreferrer" : undefined}
            className="rounded-lg border border-black/10 p-2 transition-all hover:border-black hover:bg-black hover:text-white"
          >
            <Icon className="h-4 w-4" />
          </Link>
        );
      })}
    </div>
  );
}