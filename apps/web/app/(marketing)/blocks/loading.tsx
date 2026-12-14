import { Navbar } from "@/components/navigation";

export default function BlocksLoading() {
  return (
    <>
      <Navbar />
      <main aria-busy="true" className="min-h-[70vh]">
        <section className="border-b border-line">
          <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-8">
            <div className="animate-pulse py-20 lg:py-28">
              <div className="h-3 w-20 rounded bg-soft-strong" />
              <div className="mt-6 h-14 w-full max-w-2xl rounded-lg bg-soft-strong" />
              <div className="mt-4 h-4 w-full max-w-xl rounded bg-soft" />
              <div className="mt-8 h-8 w-48 rounded-full bg-soft" />
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-8">
          <div className="flex gap-2 border-b border-line py-4">
            {[64, 72, 80, 76, 64].map((width, index) => (
              <div
                key={index}
                className="h-7 animate-pulse rounded-full bg-soft"
                style={{ width }}
              />
            ))}
          </div>

          <div className="grid gap-5 py-10 md:grid-cols-2 lg:py-12">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="h-80 animate-pulse border-b border-line bg-soft" />
                <div className="animate-pulse space-y-3 p-5">
                  <div className="h-3 w-20 rounded bg-soft-strong" />
                  <div className="h-5 w-40 rounded bg-soft-strong" />
                  <div className="h-3 w-full rounded bg-soft" />
                  <div className="h-3 w-2/3 rounded bg-soft" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
