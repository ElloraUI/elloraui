import Image from "next/image";

export default function Loading() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5">
      <Image
        src="/logos/elloraui-logo.png"
        alt="ElloraUI"
        width={40}
        height={40}
        className="h-10 w-10 animate-pulse"
      />

      <span className="text-sm text-neutral-400">
        Loading ElloraUI…
      </span>
    </main>
  );
}