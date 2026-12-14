"use client";

import { useEffect, useRef, useState } from "react";

interface LazyPreviewProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Mounts a preview once it comes near the viewport. Animated blocks also
 * pause themselves offscreen; this avoids paying for markup and observers
 * for cards a visitor never scrolls to.
 */
export function LazyPreview({ children, className }: LazyPreviewProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {visible ? (
        children
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-soft"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-line-strong" />
        </div>
      )}
    </div>
  );
}
