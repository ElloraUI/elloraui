import { navbarItems } from "./navbar.constants";
import { NavbarItem } from "./navbar-item";

export function NavbarLinks() {
  return (
    <nav className="hidden items-center gap-8 lg:flex">
      {navbarItems.map((item) => (
        <NavbarItem
          key={item.href}
          item={item}
        />
      ))}
    </nav>
  );
}