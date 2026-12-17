"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { ComponentEntry } from "@/config/registry";
import { isNew } from "@/lib/catalog";

import { cardPreviewSlugs } from "./card-preview-slugs";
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
  const cardRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const { activeSlug, activate, deactivate, canPreview } = usePreview();
  const active = activeSlug === component.slug;
  const alwaysLive = cardPreviewSlugs.has(component.slug);

  const titleId = `component-${component.slug}-title`;
  const descriptionId = `component-${component.slug}-description`;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    function onPointerEnter() {
      activate(component.slug);
    }

    function onPointerLeave() {
      deactivate(component.slug);
    }

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [activate, component.slug, deactivate]);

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
      ref={cardRef}
      id={component.slug}
      data-slot="component-card"
      data-preview={active ? "live" : "poster"}
      className="catalog-preview-card group relative flex h-full scroll-mt-24 flex-col border border-line bg-surface"
    >
      <div aria-hidden={alwaysLive ? undefined : true} className="p-3 sm:p-3.5">
        <div className="relative aspect-[4/3] overflow-hidden border border-line bg-soft @container">
          {!alwaysLive && (
            <PosterImage
              slug={component.slug}
              category={component.category}
              priority={priority}
            />
          )}

          {alwaysLive ? (
            <LivePreview slug={component.slug} persistent />
          ) : (
            canPreview && active && <LivePreview slug={component.slug} />
          )}
        </div>
      </div>

      <div className="pointer-events-none relative z-20 flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3
            id={titleId}
            className="text-[15px] font-medium leading-5 text-foreground"
          >
            {component.name}
          </h3>

          {isNew(component) && (
            <span className="shrink-0 border border-line px-1.5 py-px text-[10px] font-medium text-muted">
              New
            </span>
          )}
        </div>

        <p
          id={descriptionId}
          className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-[1.55] text-muted"
        >
          {component.description}
        </p>
      </div>

      <Link
        ref={linkRef}
        href={component.href}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onFocus={() => activate(component.slug)}
        onBlur={() => deactivate(component.slug)}
        className="absolute inset-0 z-10"
      />
    </div>
  );
}
