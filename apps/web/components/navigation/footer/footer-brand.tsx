import Image from "next/image";
import Link from "next/link";

export function FooterBrand() {
  return (
    <div className="max-w-xs">
      <Link href="/" className="inline-flex items-center gap-2">
        <Image
          src="/logos/elloraui-logo.png"
          alt="ElloraUI"
          width={42}
          height={42}
        />

        <span className="text-xl font-semibold tracking-[-0.06em]">
          Ellora<span className="font-bold">UI</span>
        </span>
      </Link>

      <p className="mt-5 text-sm leading-7 text-neutral-600">
        Beautiful React components, blocks and templates — copied into your
        codebase, owned by you.
      </p>

      <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-500">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        Early access — everything free
      </p>
    </div>
  );
}