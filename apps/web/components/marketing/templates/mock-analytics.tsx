export function MockAnalytics() {
  return (
    <div className="grid h-full grid-cols-[190px_1fr] overflow-hidden bg-white">
      <aside className="hidden flex-col border-r border-neutral-100 bg-neutral-50 p-4 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-neutral-950 text-[10px] font-bold text-white">
            A
          </span>
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            Atlas
          </span>
        </div>

        <nav className="flex flex-col gap-1 text-[13px] text-neutral-500">
          {[
            { label: "Overview", active: true },
            { label: "Analytics" },
            { label: "Reports" },
            { label: "Customers" },
            { label: "Invoices" },
            { label: "Settings" },
          ].map((item) => (
            <span
              key={item.label}
              className={
                item.active
                  ? "rounded-lg bg-white px-3 py-2 font-medium text-neutral-950 shadow-sm"
                  : "rounded-lg px-3 py-2"
              }
            >
              {item.label}
            </span>
          ))}
        </nav>

        <div className="mt-auto rounded-xl bg-neutral-950 p-3">
          <span className="block text-xs font-medium text-white">
            Upgrade to Pro
          </span>
          <span className="mt-0.5 block text-[11px] text-neutral-400">
            Unlock your full history.
          </span>
        </div>
      </aside>

      <div className="min-w-0 p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold tracking-tight text-neutral-950">
              Overview
            </p>
            <p className="mt-0.5 text-xs text-neutral-500">
              Last 30 days · Updated a moment ago
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-600 sm:block">
              Last 30 days
            </span>
            <span className="rounded-lg bg-neutral-950 px-2.5 py-1.5 text-xs font-medium text-white">
              Export
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Revenue", value: "$128,400", delta: "+12.4%" },
            { label: "Active users", value: "8,912", delta: "+3.1%" },
            { label: "Conversion", value: "4.82%", delta: "-0.4%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-neutral-100 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              <p className="text-[11px] text-neutral-500">{stat.label}</p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-neutral-950 sm:text-base">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-emerald-600">
                {stat.delta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-neutral-100">
          <svg
            viewBox="0 0 640 150"
            className="h-36 w-full"
            role="img"
            aria-label="Revenue chart trending upward"
          >
            <defs>
              <linearGradient
                id="mock-area"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[25, 50, 75, 100, 125].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="640"
                y2={y}
                stroke="#f5f5f4"
                strokeWidth="1"
              />
            ))}

            <path
              d="M0 118 C40 112 55 96 95 100 C135 104 150 72 190 76 C230 80 250 92 285 78 C320 64 335 40 375 46 C415 52 430 60 465 44 C500 28 520 34 560 24 C585 18 610 14 640 16 L640 150 L0 150 Z"
              fill="url(#mock-area)"
            />

            <path
              d="M0 118 C40 112 55 94 95 98 C135 100 150 68 190 74 C230 76 250 88 285 74 C320 62 335 38 375 44 C415 48 430 56 465 42 C500 26 520 32 560 22 C585 18 610 13 640 14"
              fill="none"
              stroke="#f97316"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}