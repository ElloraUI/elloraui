"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ElementType,
} from "react";

import type { CatalogView } from "@/lib/catalog-view";
import type { ComponentGroup } from "@/lib/catalog";
import {
  getCategoryAnchorId,
  getCategorySlug,
  isNew,
} from "@/lib/catalog";
import { cn } from "@/lib/cn";

import { CategoryIcon } from "./category-icon";

const STORAGE_KEY = "ellora:components-sidebar:v1";

const POSITION_SPRING = { stiffness: 380, damping: 34, mass: 0.7 };
const HEIGHT_SPRING = { stiffness: 300, damping: 33, mass: 0.8 };
const OPACITY_SPRING = { stiffness: 320, damping: 36, mass: 0.8 };

const MotionLink = motion.create(Link);

const lastActiveFrames: Partial<Record<"desktop" | "drawer", Position>> = {};

interface CatalogSidebarProps {
  groups: ComponentGroup[];
  total: number;
  variant?: "desktop" | "drawer";
  activeView?: CatalogView;
  onNavigate?: () => void;
}

interface Position {
  y: number;
  height: number;
}

interface Glide {
  y: MotionValue<number>;
  height: MotionValue<number>;
  opacity: MotionValue<number>;
  move: (position: Position, visible: boolean) => void;
  snap: (position: Position, visible: boolean) => void;
  fade: () => void;
}

function useGlide(
  reduced: boolean,
  initial: Position | null,
  initiallyVisible: boolean,
): Glide {
  const yTarget = useMotionValue(initial?.y ?? 0);
  const heightTarget = useMotionValue(initial?.height ?? 0);
  const opacityTarget = useMotionValue(initiallyVisible ? 1 : 0);

  const y = useSpring(yTarget, POSITION_SPRING);
  const height = useSpring(heightTarget, HEIGHT_SPRING);
  const opacity = useSpring(opacityTarget, OPACITY_SPRING);

  const snap = useCallback(
    (position: Position, visible: boolean) => {
      // Set the source targets, then jump the springs so the first frame
      // lands exactly on the item without a slide from the origin.
      yTarget.set(position.y);
      heightTarget.set(position.height);
      opacityTarget.set(visible ? 1 : 0);
      y.jump(position.y);
      height.jump(position.height);
      opacity.jump(visible ? 1 : 0);
    },
    [height, heightTarget, opacity, opacityTarget, y, yTarget],
  );

  const move = useCallback(
    (position: Position, visible: boolean) => {
      if (reduced) {
        snap(position, visible);
        return;
      }

      yTarget.set(position.y);
      heightTarget.set(position.height);
      opacityTarget.set(visible ? 1 : 0);
    },
    [heightTarget, opacityTarget, reduced, snap, yTarget],
  );

  const fade = useCallback(() => {
    if (reduced) {
      opacityTarget.set(0);
      opacity.jump(0);
      return;
    }

    opacityTarget.set(0);
  }, [opacity, opacityTarget, reduced]);

  return useMemo(
    () => ({ y, height, opacity, move, snap, fade }),
    [fade, height, move, opacity, snap, y],
  );
}



function readCollapsedGroups(): Record<string, boolean> {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};

    const parsed = JSON.parse(stored) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const collapsed: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === true) collapsed[key] = true;
    }
    return collapsed;
  } catch {
    return {};
  }
}

function persistCollapsedGroups(collapsed: Record<string, boolean>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsed));
  } catch {
    // Storage can be unavailable in private modes. The sidebar still works.
  }
}

export function CatalogSidebar({
  groups,
  total,
  variant = "desktop",
  activeView,
  onNavigate,
}: CatalogSidebarProps) {
  const pathname = usePathname();
  const isComponentsPage = pathname === "/components";
  const baseId = useId();
  const reducedMotion = useReducedMotion() === true;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [animateGroups, setAnimateGroups] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);
  const focusedRef = useRef<HTMLElement | null>(null);
  const hoverCapableRef = useRef(false);
  const activeReadyRef = useRef(false);
  const [initialActiveFrame] = useState<Position | null>(
    () => lastActiveFrames[variant] ?? null,
  );

  const hover = useGlide(reducedMotion, null, false);
  const active = useGlide(
    reducedMotion,
    initialActiveFrame,
    initialActiveFrame !== null,
  );

  const rowHeight = variant === "drawer" ? "h-11" : "h-8";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(readCollapsedGroups());

    const frame = window.requestAnimationFrame(() => setAnimateGroups(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      hoverCapableRef.current = query.matches;
    };

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const itemPosition = useCallback((element: HTMLElement): Position | null => {
    const nav = navRef.current;
    if (!nav || !nav.contains(element)) return null;

    let node: HTMLElement | null = element;
    while (node && node !== nav) {
      if (node.dataset.sidebarPanel === "collapsed") return null;
      node = node.parentElement;
    }

    return { y: element.offsetTop, height: element.offsetHeight };
  }, []);

  const activeItem = useCallback(
    () =>
      navRef.current?.querySelector<HTMLElement>(
        '[data-sidebar-active="true"]',
      ) ?? null,
    [],
  );

  const syncActive = useCallback(
    (instant = false) => {
      const element = activeItem();
      const position = element ? itemPosition(element) : null;

      if (!position) {
        active.fade();
        return;
      }

      if (instant) {
        active.snap(position, true);
      } else {
        active.move(position, true);
      }
    },
    [active, activeItem, itemPosition],
  );

  const syncHovered = useCallback(() => {
    if (hoveredRef.current) {
      const position = itemPosition(hoveredRef.current);
      if (position) {
        hover.move(position, true);
        return;
      }

      hoveredRef.current = null;
    }

    if (focusedRef.current) {
      const position = itemPosition(focusedRef.current);
      if (position) {
        hover.move(position, true);
        return;
      }

      focusedRef.current = null;
    }

    hover.fade();
  }, [hover, itemPosition]);

  const settleHover = useCallback(() => {
    const element = activeItem();
    const position = element ? itemPosition(element) : null;

    if (position) {
      hover.move(position, false);
    } else {
      hover.fade();
    }
  }, [activeItem, hover, itemPosition]);

  useEffect(() => {
    if (!isComponentsPage) {
      const frame = window.requestAnimationFrame(() =>
        setActiveCategory(null),
      );
      return () => window.cancelAnimationFrame(frame);
    }

    const sections = groups.flatMap((group) => {
      const slug = getCategorySlug(group.category);
      const anchor = document.getElementById(
        getCategoryAnchorId(group.category),
      );
      if (!anchor) return [];

      const element =
        anchor.closest<HTMLElement>("[data-catalog-category]") ??
        anchor.closest<HTMLElement>("section") ??
        anchor;

      return [{ slug, element }];
    });

    if (sections.length === 0) {
      const frame = window.requestAnimationFrame(() =>
        setActiveCategory(null),
      );
      return () => window.cancelAnimationFrame(frame);
    }

    let frame = 0;

    const update = () => {
      const threshold = 120;
      const rawHash = window.location.hash.slice(1);
      let hashTarget: HTMLElement | null = null;

      if (rawHash) {
        let id = rawHash;
        try {
          id = decodeURIComponent(rawHash);
        } catch {
          id = rawHash;
        }
        hashTarget = document.getElementById(id);
      }

      if (hashTarget) {
        const match = sections.find((section) =>
          section.element.contains(hashTarget),
        );

        if (match) {
          const sectionRect = match.element.getBoundingClientRect();
          const targetRect = hashTarget.getBoundingClientRect();

          if (
            sectionRect.top <= threshold &&
            sectionRect.bottom > threshold &&
            targetRect.top <= threshold + 80 &&
            targetRect.bottom > 0
          ) {
            setActiveCategory(match.slug);
            return;
          }
        }
      }

      let current: string | null = null;
      let currentTop = -Infinity;

      for (const section of sections) {
        const top = section.element.getBoundingClientRect().top;

        if (top <= threshold && top > currentTop) {
          current = section.slug;
          currentTop = top;
        }
      }

      setActiveCategory(current);
    };

    const schedule = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("popstate", schedule);
    };
  }, [activeView, groups, isComponentsPage]);

  useEffect(() => {
    syncActive(!activeReadyRef.current && initialActiveFrame === null);
    activeReadyRef.current = true;
  }, [
    activeCategory,
    pathname,
    collapsed,
    syncActive,
    initialActiveFrame,
  ]);

  useEffect(() => {
    const update = () => {
      lastActiveFrames[variant] = {
        y: active.y.get(),
        height: active.height.get(),
      };
    };

    update();
    const stopY = active.y.on("change", update);
    const stopHeight = active.height.on("change", update);

    return () => {
      stopY();
      stopHeight();
    };
  }, [active, variant]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const observer = new ResizeObserver(() => {
      syncActive(false);
      syncHovered();
    });

    observer.observe(nav);
    return () => observer.disconnect();
  }, [syncActive, syncHovered]);

  function toggleGroup(category: string) {
    setCollapsed((current) => {
      const next = { ...current, [category]: !current[category] };
      persistCollapsedGroups(next);
      return next;
    });
  }

  function showHighlight(element: HTMLElement) {
    const position = itemPosition(element);
    if (position) hover.move(position, true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (!hoverCapableRef.current) return;

    const target = (event.target as Element).closest<HTMLElement>(
      "[data-sidebar-item]",
    );
    if (!target || target === hoveredRef.current) return;

    hoveredRef.current = target;
    showHighlight(target);
  }

  function handlePointerLeave() {
    if (!hoveredRef.current) return;
    hoveredRef.current = null;

    if (focusedRef.current) {
      const position = itemPosition(focusedRef.current);
      if (position) {
        hover.move(position, true);
        return;
      }
    }

    settleHover();
  }

  function handleFocus(event: React.FocusEvent<HTMLElement>) {
    const target = (event.target as Element).closest<HTMLElement>(
      "[data-sidebar-item]",
    );
    if (!target) return;

    focusedRef.current = null;
    if (!target.matches(":focus-visible")) return;

    focusedRef.current = target;
    showHighlight(target);
  }

  function handleBlur(event: React.FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;

    focusedRef.current = null;
    if (hoveredRef.current) return;

    settleHover();
  }

  const panelTransition =
    animateGroups && !reducedMotion
      ? { duration: 0.14, ease: "easeOut" as const }
      : { duration: 0 };

  const allComponentsActive =
    isComponentsPage && activeCategory === null;
  const samePageHash =
    isComponentsPage &&
    (activeView === "catalog" || activeView === "previews");
  const CategoryAnchor: ElementType = samePageHash ? "a" : Link;

  let entryIndex = 0;
  const nextEntry = () => entryIndex++;
  const entry = (index: number) => ({
    initial: { opacity: 0, y: 5 },
    animate: { opacity: 1, y: 0 },
    transition: reducedMotion
      ? { duration: 0 }
      : {
          type: "spring" as const,
          ...POSITION_SPRING,
          delay: 0.02 + Math.min(index, 16) * 0.025,
        },
  });

  return (
    <nav
      ref={navRef}
      aria-label="Component categories"
      className="relative isolate"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 bg-soft/40"
        style={{ y: hover.y, height: hover.height, opacity: hover.opacity }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] border-l-2 border-l-foreground bg-soft"
        style={{ y: active.y, height: active.height, opacity: active.opacity }}
      />

      <MotionLink
        href="/components"
        onClick={onNavigate}
        aria-current={allComponentsActive ? "page" : undefined}
        data-sidebar-item
        data-sidebar-active={allComponentsActive ? "true" : undefined}
        {...entry(nextEntry())}
        className={cn(
          "catalog-pressable relative z-10 flex items-center justify-between gap-2 px-2 text-[13px] font-medium active:bg-soft/60",
          rowHeight,
          allComponentsActive
            ? "text-foreground"
            : "text-muted hover:text-foreground",
        )}
      >
        <span>All components</span>
        <span className="font-mono text-[10px] tabular-nums text-muted">
          {total}
        </span>
      </MotionLink>

      <div className="mt-4 space-y-1">
        {groups.map((group) => {
          const isCollapsed = collapsed[group.category] === true;
          const slug = getCategorySlug(group.category);
          const anchorId = getCategoryAnchorId(group.category);
          const panelId = `${baseId}-${slug}`;
          const categoryHref = samePageHash
            ? `#${anchorId}`
            : `/components#${anchorId}`;
          const categoryActive = isComponentsPage && activeCategory === slug;

          return (
            <div key={group.category}>
              <motion.div
                {...entry(nextEntry())}
                className="flex items-center"
              >
                <CategoryAnchor
                  href={categoryHref}
                  onClick={() => {
                    if (isComponentsPage) setActiveCategory(slug);
                    onNavigate?.();
                  }}
                  aria-current={categoryActive ? "location" : undefined}
                  data-sidebar-item
                  data-sidebar-active={categoryActive ? "true" : undefined}
                  className={cn(
                    "catalog-pressable group flex min-w-0 flex-1 items-center gap-2 px-2 text-[13px] font-medium active:bg-soft/60",
                    rowHeight,
                    categoryActive
                      ? "text-foreground"
                      : "text-foreground/90 hover:text-foreground",
                  )}
                >
                  <CategoryIcon
                    category={group.category}
                    className="text-faint transition-colors duration-fast ease-out group-hover:text-foreground"
                  />

                  <span className="min-w-0 flex-1 truncate">
                    {group.category}
                  </span>

                  <span className="font-mono text-[10px] tabular-nums text-muted">
                    {group.items.length}
                  </span>
                </CategoryAnchor>

                <button
                  type="button"
                  onClick={() => toggleGroup(group.category)}
                  aria-expanded={!isCollapsed}
                  aria-controls={panelId}
                  aria-label={`${isCollapsed ? "Show" : "Hide"} ${group.category} components`}
                  data-sidebar-item
                  className={cn(
                    "catalog-pressable catalog-icon-control relative z-10 flex shrink-0 items-center justify-center text-faint hover:bg-soft/60 hover:text-foreground active:bg-soft/60",
                    variant === "drawer" ? "size-11" : "size-8",
                  )}
                >
                  <ChevronRight
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 transition-transform duration-200 ease-out motion-reduce:transition-none",
                      !isCollapsed && "rotate-90",
                    )}
                  />
                </button>
              </motion.div>

              <motion.div
                id={panelId}
                data-sidebar-panel={isCollapsed ? "collapsed" : "open"}
                initial={false}
                animate={{
                  height: isCollapsed ? 0 : "auto",
                  opacity: isCollapsed ? 0 : 1,
                }}
                transition={panelTransition}
                inert={isCollapsed || undefined}
                className="ms-4 overflow-hidden border-s border-line ps-2"
              >
                {group.items.map((component) => {
                  const isCurrent = pathname === component.href;

                  return (
                    <MotionLink
                      key={component.slug}
                      href={component.href}
                      onClick={onNavigate}
                      aria-current={isCurrent ? "page" : undefined}
                      data-sidebar-item
                      data-sidebar-active={isCurrent ? "true" : undefined}
                      {...entry(nextEntry())}
                      className={cn(
                        "catalog-pressable relative z-10 flex items-center justify-between gap-2 px-2 text-[13px] active:bg-soft/60",
                        rowHeight,
                        isCurrent
                          ? "font-medium text-foreground"
                          : "text-muted hover:text-foreground",
                      )}
                    >
                      <span className="truncate">{component.name}</span>

                      {isNew(component) && (
                        <span className="shrink-0 border border-line bg-surface px-1.5 py-px text-[10px] font-medium text-foreground">
                          New
                        </span>
                      )}
                    </MotionLink>
                  );
                })}
              </motion.div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
