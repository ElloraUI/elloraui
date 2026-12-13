interface ArtProps {
  className?: string;
}

const NAV_ITEMS = [
  { label: 84, active: true },
  { label: 64 },
  { label: 92 },
  { label: 58 },
  { label: 76 },
];

const STATS = [
  { x: 194, label: "Revenue", value: "$48.2k", delta: "+12.4%" },
  { x: 418, label: "Active users", value: "2,840", delta: "+6.1%" },
  { x: 642, label: "Conversion", value: "92%", delta: "+2.3%" },
];

const SOURCES = [
  { width: 112, opacity: 1 },
  { width: 92, opacity: 0.8 },
  { width: 64, opacity: 0.6 },
  { width: 40, opacity: 0.45 },
];

const MUTED = "#8b8b95";
const INK = "#fafafa";
const SURFACE = "#131317";

/** A dark analytics dashboard drawn as vector art. Decorative only. */
export function DashboardArt({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 880 440"
      preserveAspectRatio="xMinYMin slice"
      role="img"
      aria-label="Analytics dashboard interface preview"
      className={className}
    >
      <defs>
        <linearGradient id="ellora-dash-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3b82f6" stopOpacity="0.35" />
          <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* App background */}
      <rect width="880" height="440" fill="#0e0e11" />

      {/* Sidebar */}
      <rect width="170" height="440" fill="#0a0a0c" />
      <line x1="170" x2="170" y2="440" stroke="#fff" strokeOpacity="0.08" />
      <rect x="20" y="20" width="22" height="22" rx="6" fill={INK} />
      <rect x="52" y="27" width="54" height="8" rx="4" fill={INK} fillOpacity="0.8" />

      {NAV_ITEMS.map((item, index) => {
        const y = 80 + index * 34;

        return (
          <g key={index}>
            {item.active && (
              <rect x="12" y={y} width="146" height="28" rx="7" fill="#fff" fillOpacity="0.07" />
            )}
            <rect
              x="24"
              y={y + 9}
              width="10"
              height="10"
              rx="3"
              fill={item.active ? "#3b82f6" : "#fff"}
              fillOpacity={item.active ? 1 : 0.25}
            />
            <rect
              x="44"
              y={y + 11}
              width={item.label}
              height="6"
              rx="3"
              fill="#fff"
              fillOpacity={item.active ? 0.7 : 0.25}
            />
          </g>
        );
      })}

      {/* Top bar */}
      <line x1="170" x2="880" y1="56" y2="56" stroke="#fff" strokeOpacity="0.08" />
      <rect x="194" y="16" width="240" height="24" rx="7" fill="#fff" fillOpacity="0.05" />
      <rect x="208" y="25" width="70" height="6" rx="3" fill="#fff" fillOpacity="0.2" />
      <circle cx="850" cy="28" r="12" fill="#1f1f26" />
      <circle cx="850" cy="28" r="12" fill="none" stroke="#fff" strokeOpacity="0.12" />

      {/* Stat cards */}
      {STATS.map((stat) => (
        <g key={stat.label}>
          <rect
            x={stat.x}
            y="76"
            width="206"
            height="88"
            rx="10"
            fill={SURFACE}
            stroke="#fff"
            strokeOpacity="0.08"
          />
          <text x={stat.x + 16} y="104" fontSize="11" fill={MUTED}>
            {stat.label}
          </text>
          <text
            x={stat.x + 16}
            y="140"
            fontSize="26"
            fontWeight="600"
            letterSpacing="-0.6"
            fill={INK}
          >
            {stat.value}
          </text>
          <text x={stat.x + 190} y="140" fontSize="11" textAnchor="end" fill="#4ade80">
            {stat.delta}
          </text>
        </g>
      ))}

      {/* Chart panel */}
      <rect
        x="194"
        y="184"
        width="430"
        height="232"
        rx="10"
        fill={SURFACE}
        stroke="#fff"
        strokeOpacity="0.08"
      />
      <text x="214" y="212" fontSize="12" fontWeight="500" fill={INK}>
        Revenue over time
      </text>
      <text x="604" y="212" fontSize="11" textAnchor="end" fill={MUTED}>
        Last 30 days
      </text>

      {[244, 284, 324, 364].map((y) => (
        <line key={y} x1="214" x2="604" y1={y} y2={y} stroke="#fff" strokeOpacity="0.06" />
      ))}

      <path
        d="M214 366 C256 352 276 318 318 324 S386 286 428 292 S494 244 536 252 S588 222 604 214 L604 396 L214 396 Z"
        fill="url(#ellora-dash-area)"
      />
      <path
        d="M214 366 C256 352 276 318 318 324 S386 286 428 292 S494 244 536 252 S588 222 604 214"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <circle cx="536" cy="252" r="9" fill="#3b82f6" fillOpacity="0.2" />
      <circle cx="536" cy="252" r="4" fill="#3b82f6" />
      <rect x="500" y="206" width="72" height="28" rx="6" fill="#1c1c21" stroke="#fff" strokeOpacity="0.1" />
      <text x="536" y="224" fontSize="11" fontWeight="500" textAnchor="middle" fill={INK}>
        $8,420
      </text>

      {/* Sources panel */}
      <rect
        x="642"
        y="184"
        width="206"
        height="232"
        rx="10"
        fill={SURFACE}
        stroke="#fff"
        strokeOpacity="0.08"
      />
      <text x="662" y="212" fontSize="12" fontWeight="500" fill={INK}>
        Top sources
      </text>

      {SOURCES.map((source, index) => {
        const y = 236 + index * 44;

        return (
          <g key={index}>
            <circle cx="672" cy={y + 10} r="10" fill="#1f1f26" />
            <rect x="692" y={y + 1} width={64 - index * 6} height="6" rx="3" fill="#fff" fillOpacity="0.35" />
            <rect x="692" y={y + 16} width="140" height="4" rx="2" fill="#fff" fillOpacity="0.08" />
            <rect
              x="692"
              y={y + 16}
              width={source.width}
              height="4"
              rx="2"
              fill="#3b82f6"
              fillOpacity={source.opacity}
            />
          </g>
        );
      })}
    </svg>
  );
}