import { Container } from "@/components/layout";

import { NavbarActions } from "./navbar-actions";
import { NavbarBrand } from "./navbar-brand";
import { NavbarLinks } from "./navbar-links";
import { NavbarMobile } from "./navbar-mobile";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/80 backdrop-blur-xl">
      <Container>
        <div className="flex h-[72px] items-center justify-between">
          <NavbarBrand />

          <NavbarLinks />

          <div className="flex items-center gap-2">
            <NavbarActions />
            <NavbarMobile />
          </div>
        </div>
      </Container>
    </header>
  );
}