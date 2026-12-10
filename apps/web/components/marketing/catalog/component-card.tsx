"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { ComponentEntry } from "@/config/registry";
import { isNew } from "@/lib/catalog";

import { LivePreview } from "./live-preview";
import { PosterImage } from "./poster-image";
import { usePreview } from "./preview-provider";

interface ComponentCardProps {
  component: ComponentEntry;
  priority?: boolean;
}

export function ComponentCard({
  component,
  priority = false,
}: ComponentCardProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const { activeSlug, activate, deactivate, canPreview } = usePreview();
  const active = activeSlug === component.slug;

  const titleId = `component-${component.slug}-title`;
  const descriptionId = `component-${component.slug}-description`;

  useEffect(() => {
    if (!active || !linkRef.current) return;

    const card = linkRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          deactivate(component.slug);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [active, component.slug, deactivate]);

  return (
    <div
      data-slot="component-card"
      data-preview={active ? "live" : "poster"}
      className="relative flex h-full flex-col rounded-xl border border-line bg-surface transition-colors duration-150 hover:border-line-strong"
    >
      <div
        aria-hidden="true"
        className="relative aspect-[16/10] overflow-hidden rounded-t-xl border-b border-line bg-soft @container"
      >
        <PosterImage
          slug={component.slug}
          category={component.category}
          priority={priority}
        />

        {canPreview && active && <LivePreview slug={component.slug} />}
      </div>

      <div className="pointer-events-none relative z-20 flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3
            id={titleId}
            className="text-[15px] font-medium leading-5 text-foreground"
          >
            {component.name}
          </h3>

          {isNew(component) && (
            <span className="shrink-0 rounded-full border border-line px-1.5 py-px text-[10px] font-medium text-muted">
              New
            </span>
          )}
        </div>

        <p
          id={descriptionId}
          className="mt-1.5 line-clamp-2 min-h-10 text-[13px] leading-5 text-muted"
        >
          {component.description}
        </p>
      </div>

      <Link
        ref={linkRef}
        href={component.href}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onPointerEnter={() => activate(component.slug)}
        onPointerLeave={() => deactivate(component.slug)}
        onFocus={() => activate(component.slug)}
        onBlur={() => deactivate(component.slug)}
        className="absolute inset-0 z-10 rounded-xl"
      />
    </div>
  );
}
