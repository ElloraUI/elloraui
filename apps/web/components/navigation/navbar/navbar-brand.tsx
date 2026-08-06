import Image from "next/image";
import Link from "next/link";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 transition-opacity duration-200 hover:opacity-80"
    >
      <Image
        src="/logos/elloraui-logo.png"
        alt="ElloraUI"
        width={36}
        height={36}
        priority
        className="h-8 w-8 select-none object-contain"
      />

      <span className="select-none text-[19px] font-medium tracking-[-0.04em] text-foreground">
        ElloraUI
      </span>
    </Link>
  );
}