import Image from "next/image";
import Link from "next/link";

export function FooterBrand() {
  return (
    <div className="max-w-sm">
      <Link
        href="/"
        className="inline-flex items-center gap-2"
      >
        <Image
          src="public/logos/elloraui-logo.png"
          alt="ElloraUI"
          width={42}
          height={42}
        />

        <span className="text-xl font-semibold tracking-[-0.06em]">
          llora<span className="font-bold">UI</span>
        </span>
      </Link>

      <p className="mt-5 text-sm leading-7 text-neutral-600">
        Beautiful React components built for modern applications.
        Open source, accessible, production-ready and crafted for
        developers who care about design.
      </p>
    </div>
  );
}