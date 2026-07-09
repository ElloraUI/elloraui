import { Menu } from "lucide-react";

export function NavbarMobile() {
  return (
    <button
      type="button"
      aria-label="Open navigation menu"
      className="rounded-lg border border-black/10 p-2 transition-colors hover:bg-neutral-100 lg:hidden"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}