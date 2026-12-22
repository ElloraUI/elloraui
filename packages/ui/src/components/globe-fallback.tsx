"use client";

import * as React from "react";

/**
 * Static SVG Earth shown behind the WebGL canvas while textures load and
 * kept as the fallback when WebGL is unavailable. Internal to the globe
 * family; themed through the shared `--globe-*` tokens.
 */
export function GlobeFallback() {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const oceanId = `globe-ocean-${uid}`;
  const clipId = `globe-clip-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center p-6"
    >
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id={oceanId} cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor="var(--globe-land)" stopOpacity="0.5" />
            <stop offset="48%" stopColor="var(--globe-ocean)" stopOpacity="0.96" />
            <stop offset="100%" stopColor="var(--globe-ocean)" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="100" cy="100" r="70" />
          </clipPath>
        </defs>

        <circle
          cx="100"
          cy="100"
          r="74"
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <circle cx="100" cy="100" r="70" fill={`url(#${oceanId})`} />

        <g
          clipPath={`url(#${clipId})`}
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        >
          <ellipse cx="100" cy="100" rx="70" ry="24" />
          <ellipse cx="100" cy="100" rx="70" ry="48" />
          <ellipse cx="100" cy="100" rx="24" ry="70" />
          <ellipse cx="100" cy="100" rx="48" ry="70" />
        </g>

        <g
          clipPath={`url(#${clipId})`}
          fill="var(--globe-land)"
          fillOpacity="0.78"
        >
          <path d="M60 60c8-6 20-5 27 2 5 5 4 13-2 18-4 5-7 13-12 13-6-1-8-9-13-15-5-6-4-13 0-18Z" />
          <path d="M97 43c6-2 12 2 10 8-4 4-10 3-13-1-1-2 0-5 3-7Z" />
          <path d="M80 100c6-2 12 3 12 10-2 9-6 19-10 24-5-5-7-15-6-24 1-5 2-9 4-10Z" />
          <path d="M98 66c6-4 14-2 17 3-2 5-9 6-14 5-4-2-5-5-3-8Z" />
          <path d="M100 77c8-2 14 4 16 14 0 11-6 22-12 27-5-7-9-19-8-29 0-6 1-10 4-12Z" />
          <path d="M113 61c12-4 28 0 36 8 6 8 1 18-9 22-8 2-14-2-20-4-6-2-10-8-8-14 0-5 0-9 1-12Z" />
          <path d="M126 87c4 2 6 8 2 12-4-2-6-8-2-12Z" />
          <path d="M136 98c6 0 10 4 8 8-4 2-8-2-10-4l2-4Z" />
          <path d="M148 77c4 2 4 8 0 10-2-4-2-8 0-10Z" />
          <path d="M139 111c8-2 16 2 16 10-4 6-12 6-18 2-2-4 0-10 2-12Z" />
        </g>

        <circle
          cx="100"
          cy="100"
          r="70"
          fill="none"
          stroke="var(--globe-atmosphere)"
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}
