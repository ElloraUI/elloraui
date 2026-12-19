"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  Portal,
  useEscapeKey,
  useFocusTrap,
  useReturnFocus,
  useScrollLock,
} from "../lib/overlay";

/** One large link in the FullscreenMenu. */
export interface FullscreenMenuItem {
  /** Link label. */
  label: string;
  /** Destination URL. */
  href: string;
  /** Optional short supporting line. */
  description?: string;
}

export interface FullscreenMenuProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Menu destinations. */
  items: FullscreenMenuItem[];
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Small eyebrow above the links. */
  eyebrow?: string;
  /** Content rendered at the bottom of the overlay. */
  footer?: React.ReactNode;
  /** Accessible label for the trigger when closed. */
  openLabel?: string;
  /** Accessible label for the close controls when open. */
  closeLabel?: string;
}

interface MenuOrigin {
  x: number;
  y: number;
}

/**
 * FullscreenMenu — a full-page navigation overlay revealed with a clip-path
 * circle from the trigger, with staggered link rows, body scroll lock, focus
 * trap, Escape close and focus restoration.
 */
export const FullscreenMenu = React.forwardRef<HTMLDivElement, FullscreenMenuProps>(
  function FullscreenMenu(
    {
      className,
      items,
      open,
      defaultOpen = false,
      onOpenChange,
      eyebrow = "Navigate",
      footer,
      openLabel = "Open menu",
      closeLabel = "Close menu",
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const panelId = `${useLabelId()}-fullscreen`;
    const [isOpen, setOpen] = useControllableState<boolean>({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: "FullscreenMenu",
    });
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const panelRef = React.useRef<HTMLElement | null>(null);
    const [mounted, setMounted] = React.useState(false);
    const [visible, setVisible] = React.useState(false);
    const [origin, setOrigin] = React.useState<MenuOrigin>({ x: 16, y: 16 });

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref]
    );

    useScrollLock(mounted);
    useEscapeKey(isOpen, setOpen);
    useReturnFocus(isOpen);
    useFocusTrap(panelRef, isOpen && mounted);

    React.useEffect(() => {
      if (isOpen) {
        setMounted(true);
        const frame = window.requestAnimationFrame(() => setVisible(true));
        return () => window.cancelAnimationFrame(frame);
      }

      setVisible(false);
      if (!mounted) return;
      // Match the panel's exit transition (opacity fade when reduced).
      const timer = window.setTimeout(
        () => setMounted(false),
        reduced ? 120 : 480
      );
      return () => window.clearTimeout(timer);
    }, [isOpen, mounted, reduced]);

    const handleToggle = () => {
      if (!isOpen) {
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect) {
          setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
        }
      }
      setOpen(!isOpen);
    };

    const showPanel = isOpen && visible;

    return (
      <div
        ref={setRootRef}
        className={cn("relative inline-flex", className)}
        {...props}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={isOpen ? closeLabel : openLabel}
          onClick={handleToggle}
          className={cn(
            "relative inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-foreground shadow-xs transition-colors hover:border-line-strong",
            focusRing
          )}
        >
          <span className="relative block h-4 w-5" aria-hidden="true">
            <span
              className={cn(
                "absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-[3.5px] rounded-full bg-current transition-transform duration-slow ease-spring-soft motion-reduce:transition-none",
                isOpen && "translate-y-[-50%] rotate-45"
              )}
            />
            <span
              className={cn(
                "absolute left-0 top-1/2 h-[1.5px] w-full translate-y-[2px] rounded-full bg-current transition-transform duration-slow ease-spring-soft motion-reduce:transition-none",
                isOpen && "translate-y-[-50%] -rotate-45"
              )}
            />
          </span>
        </button>

        {mounted ? (
          <Portal>
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className={cn(
                "fixed inset-0 z-[55] bg-foreground/20 transition-opacity duration-slow ease-out motion-reduce:transition-none",
                showPanel ? "opacity-100" : "opacity-0",
                !isOpen && "pointer-events-none"
              )}
            />
            <div
              ref={(node) => {
                panelRef.current = node;
              }}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className={cn(
                "fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-background text-foreground",
                reduced
                  ? "transition-opacity duration-fast ease-out"
                  : "transition-[clip-path] duration-slower ease-spring-soft",
                showPanel ? "opacity-100" : "opacity-0",
                !isOpen && "pointer-events-none"
              )}
              style={
                reduced
                  ? undefined
                  : {
                      clipPath: showPanel
                        ? `circle(150vmax at ${origin.x}px ${origin.y}px)`
                        : `circle(0px at ${origin.x}px ${origin.y}px)`,
                      transitionTimingFunction: showPanel
                        ? "var(--ease-spring-soft)"
                        : "var(--ease-in-out)",
                    }
              }
            >
              <div
                aria-hidden="true"
                className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_78%)]"
              />
              <button
                type="button"
                aria-label={closeLabel}
                onClick={() => setOpen(false)}
                className={cn(
                  "fixed right-5 top-5 z-10 inline-flex size-11 items-center justify-center rounded-full border border-line bg-background text-foreground transition-colors hover:border-line-strong sm:right-8 sm:top-8",
                  focusRing
                )}
              >
                <span className="relative block h-4 w-5" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full translate-y-[-50%] rotate-45 rounded-full bg-current" />
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full translate-y-[-50%] -rotate-45 rounded-full bg-current" />
                </span>
              </button>

              <div
                tabIndex={-1}
                className="relative mx-auto flex min-h-full w-full max-w-5xl flex-col px-6 pb-10 pt-20 sm:px-10 sm:pt-24"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-faint">
                  {eyebrow}
                </p>
                <nav aria-label="Site menu" className="mt-8 flex-1">
                  <ul className="border-t border-line">
                    {items.map((item, index) => (
                      <li key={item.href} className="border-b border-line">
                        <a
                          href={item.href}
                          onClick={() => setOpen(false)}
                          tabIndex={showPanel ? 0 : -1}
                          className={cn(
                            "group flex items-baseline gap-4 py-5 sm:gap-7 sm:py-6",
                            "transition-[opacity,transform] duration-slow ease-spring-soft motion-reduce:transition-none",
                            showPanel
                              ? "translate-y-0 opacity-100"
                              : "translate-y-3 opacity-0",
                            focusRing
                          )}
                          style={{
                            transitionDelay:
                              showPanel && !reduced
                                ? `${80 + Math.min(index, 6) * 32}ms`
                                : "0ms",
                          }}
                        >
                          <span className="w-7 shrink-0 font-mono text-[11px] text-faint">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[clamp(1.9rem,6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.04em] text-muted transition-[color,transform] duration-base ease-out group-hover:translate-x-2 group-hover:text-foreground group-focus-visible:translate-x-2 group-focus-visible:text-foreground motion-reduce:transition-none">
                              {item.label}
                            </span>
                            {item.description ? (
                              <span className="mt-1.5 block text-sm text-faint">
                                {item.description}
                              </span>
                            ) : null}
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-5 shrink-0 -translate-x-1 translate-y-1 text-faint opacity-0 transition-[opacity,transform] duration-base ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                {footer ? (
                  <div
                    className={cn(
                      "mt-10 flex flex-wrap items-center justify-between gap-4 text-sm text-faint transition-[opacity,transform] duration-slow ease-out motion-reduce:transition-none",
                      showPanel
                        ? "translate-y-0 opacity-100"
                        : "translate-y-2 opacity-0"
                    )}
                    style={{
                      transitionDelay: showPanel && !reduced ? "320ms" : "0ms",
                    }}
                  >
                    {footer}
                  </div>
                ) : null}
              </div>
            </div>
          </Portal>
        ) : null}
      </div>
    );
  }
);
