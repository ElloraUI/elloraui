import Image from "next/image";
import Link from "next/link";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
    >
      <Image
        src="/logos/elloraui-logo.png"
        alt="ElloraUI"
        width={42}
        height={42}
        priority
        className="h-10 w-10 select-none object-contain"
      />

      <span className="select-none text-[22px] font-semibold tracking-[-0.07em] text-black">
        Ellora<span className="font-bold">UI</span>
      </span>
    </Link>
  );
}