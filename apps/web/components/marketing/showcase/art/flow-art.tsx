interface ArtProps {
  className?: string;
}

const MUTED = "#8b8b95";

/** A wireframe on the left, the finished UI on the right. Decorative only. */
export function FlowArt({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 520 340"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A wireframe turning into a finished interface"
      className={className}
    >
      <defs>
        <marker
          id="ellora-flow-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 z" fill="#3b82f6" />
        </marker>
        <linearGradient id="ellora-flow-image" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      <text x="30" y="34" fontSize="10" letterSpacing="1.2" fill={MUTED}>
        WIREFRAME
      </text>
      <text x="300" y="50" fontSize="10" letterSpacing="1.2" fill={MUTED}>
        FINAL UI
      </text>

      {/* Wireframe screen */}
      <rect
        x="30"
        y="50"
        width="190"
        height="250"
        rx="10"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.3"
        strokeDasharray="5 5"
      />
      <rect x="46" y="66" width="70" height="8" rx="4" fill="#fff" fillOpacity="0.15" />
      <rect x="46" y="92" width="158" height="90" rx="6" fill="none" stroke="#fff" strokeOpacity="0.25" />
      <line x1="46" y1="92" x2="204" y2="182" stroke="#fff" strokeOpacity="0.15" />
      <line x1="204" y1="92" x2="46" y2="182" stroke="#fff" strokeOpacity="0.15" />
      <rect x="46" y="198" width="130" height="6" rx="3" fill="#fff" fillOpacity="0.12" />
      <rect x="46" y="212" width="150" height="6" rx="3" fill="#fff" fillOpacity="0.12" />
      <rect x="46" y="226" width="100" height="6" rx="3" fill="#fff" fillOpacity="0.12" />
      <rect
        x="46"
        y="262"
        width="64"
        height="24"
        rx="5"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.3"
        strokeDasharray="4 4"
      />

      {/* Arrow between the two screens */}
      <path
        d="M228 180 C250 180 262 192 288 192"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="1.5"
        markerEnd="url(#ellora-flow-arrow)"
      />

      {/* Final screen */}
      <rect
        x="300"
        y="66"
        width="190"
        height="250"
        rx="10"
        fill="#131317"
        stroke="#fff"
        strokeOpacity="0.12"
      />
      <rect x="316" y="82" width="70" height="8" rx="4" fill="#fafafa" fillOpacity="0.85" />
      <circle cx="458" cy="86" r="3" fill="#fff" fillOpacity="0.3" />
      <circle cx="468" cy="86" r="3" fill="#fff" fillOpacity="0.3" />
      <rect x="316" y="108" width="158" height="90" rx="6" fill="url(#ellora-flow-image)" />
      <rect x="316" y="214" width="130" height="6" rx="3" fill="#fff" fillOpacity="0.5" />
      <rect x="316" y="228" width="150" height="6" rx="3" fill="#fff" fillOpacity="0.25" />
      <rect x="316" y="242" width="100" height="6" rx="3" fill="#fff" fillOpacity="0.25" />
      <rect x="316" y="278" width="64" height="24" rx="5" fill="#2563eb" />
      <rect x="328" y="288" width="40" height="4" rx="2" fill="#fff" fillOpacity="0.9" />

      {/* Step badges */}
      <circle cx="30" cy="50" r="10" fill="#3b82f6" />
      <text x="30" y="54" fontSize="11" fontWeight="600" textAnchor="middle" fill="#fff">
        1
      </text>
      <circle cx="300" cy="66" r="10" fill="#3b82f6" />
      <text x="300" y="70" fontSize="11" fontWeight="600" textAnchor="middle" fill="#fff">
        2
      </text>

      {/* Cursor */}
      <polygon
        points="440,250 440,274 446,268 451,280 456,278 451,266 459,266"
        fill="#fafafa"
        stroke="#0a0a0a"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}