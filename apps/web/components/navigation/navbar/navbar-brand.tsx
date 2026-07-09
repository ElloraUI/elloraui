import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 transition-opacity hover:opacity-80"
    >
      <Image
        src="/logos/elloraui-logo.png"
        alt="ElloraUI Logo"
        width={36}
        height={36}
        priority
        className="h-9 w-9 object-contain"
      />

      <span className="text-lg font-semibold tracking-tight">
        {siteConfig.name}
      </span>
    </Link>
  );
}