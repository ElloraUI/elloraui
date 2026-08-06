export function MockAnalytics() {
  return (
    <div className="grid h-full grid-cols-[190px_1fr] overflow-hidden bg-background">
      <aside className="hidden flex-col border-r border-line bg-soft p-4 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-foreground text-[10px] font-bold text-background">
            A
          </span>
          <span className="text-sm font-medium tracking-tight text-foreground">
            Atlas
          </span>
        </div>

        <nav className="flex flex-col gap-1 text-[13px] text-muted">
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
                  ? "rounded-lg bg-surface px-3 py-2 font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                  : "rounded-lg px-3 py-2"
              }
            >
              {item.label}
            </span>
          ))}
        </nav>

        <div className="mt-auto rounded-xl bg-foreground p-3">
          <span className="block text-xs font-medium text-background">
            Upgrade to Pro
          </span>
          <span className="mt-0.5 block text-[11px] text-background/70">
            Unlock your full history.
          </span>
        </div>
      </aside>

      <div className="min-w-0 p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium tracking-tight text-foreground">
              Overview
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Last 30 days · Updated a moment ago
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted sm:block">
              Last 30 days
            </span>
            <span className="rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-medium text-background">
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
              className="rounded-xl border border-line bg-surface p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              <p className="text-[11px] text-faint">{stat.label}</p>
              <p className="mt-1 text-sm font-medium tracking-tight text-foreground sm:text-base">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-success">
                {stat.delta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-line">
          <svg
            viewBox="0 0 640 150"
            className="h-36 w-full"
            role="img"
            aria-label="Revenue chart trending upward"
          >
            <defs>
              <linearGradient id="mock-area" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  style={{
                    stopColor: "var(--color-foreground)",
                    stopOpacity: 0.22,
                  }}
                />
                <stop
                  offset="100%"
                  style={{
                    stopColor: "var(--color-foreground)",
                    stopOpacity: 0,
                  }}
                />
              </linearGradient>
            </defs>

            {[25, 50, 75, 100, 125].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="640"
                y2={y}
                style={{ stroke: "var(--color-line)" }}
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
              style={{ stroke: "var(--color-foreground)" }}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}