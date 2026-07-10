import Link from "next/link";

import { siteConfig } from "@/config/site";

export function DocsHeader() {
  return (
    <header className="sticky top-0 z-50 h-[72px] bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1700px] items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <img
            src="/logos/elloraui-logo.png"
            alt="ElloraUI"
            className="h-9 w-9"
          />

          <span
            className="text-xl font-semibold tracking-tight"
            style={{
              fontFamily:
                "ui-serif, Georgia, Cambria, 'Times New Roman', serif",
            }}
          >
            llora UI
          </span>
        </Link>

        <div className="text-sm text-neutral-500">
          Documentation
        </div>
      </div>
    </header>
  );
}