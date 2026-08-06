import { Button } from "@/components/ui/button";

import { NavbarSearch } from "./navbar-search";
import { NavbarThemeToggle } from "./navbar-theme-toggle";

export function NavbarActions() {
  return (
    <div className="hidden items-center gap-2.5 lg:flex">
      <NavbarSearch />

      <NavbarThemeToggle />

      <Button href="/docs/getting-started/installation" size="sm">
        Get started
      </Button>
    </div>
  );
}