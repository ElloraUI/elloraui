"use client";

import { useState } from "react";

interface TabsProps {
  tabs: string[];
  children: React.ReactNode[];
}

export function Tabs({
  tabs,
  children,
}: TabsProps) {
  const [active, setActive] = useState(0);

  return (
    <div className="my-8 rounded-2xl border border-neutral-200">
      <div className="flex border-b border-neutral-200">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            onClick={() => setActive(index)}
            className={`px-5 py-3 text-sm transition ${
              active === index
                ? "border-b-2 border-black font-medium"
                : "text-neutral-500"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="p-6">
        {children[active]}
      </div>
    </div>
  );
}