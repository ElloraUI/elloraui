import { NavbarGithub } from "./navbar-github";
import { NavbarSearch } from "./navbar-search";
import { NavbarThemeToggle } from "./navbar-theme-toggle";

export function NavbarActions() {
  return (
    <div className="hidden items-center gap-3 lg:flex">
      <NavbarSearch />
      <NavbarThemeToggle />
      <NavbarGithub />
    </div>
  );
}