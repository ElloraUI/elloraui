"use client";

import * as React from "react";
import {
  AnimatePresence,
  domMax,
  m,
  useDragControls,
  type PanInfo,
} from "motion/react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  motionMetrics,
  MotionProvider,
  transitions,
} from "../lib/motion-transitions";
import { shouldDismissSheetDrag } from "../lib/morphing-dialog";
import {
  Portal,
  useEscapeKey,
  useFocusTrap,
  useScrollLock,
} from "../lib/overlay";

interface MorphingDialogIds {
  surface: string;
  title: string;
  description: string;
  meta: string;
  hero: string;
}

interface MorphingDialogContextValue {
  ids: MorphingDialogIds;
  inModal: boolean;
  registerTitle: (present: boolean) => void;
  registerDescription: (present: boolean) => void;
}

const MorphingDialogContext =
  React.createContext<MorphingDialogContextValue | null>(null);

function useMorphingDialogContext(name: string): MorphingDialogContextValue {
  const context = React.useContext(MorphingDialogContext);
  if (!context) {
    throw new Error(`<${name}> must be used inside <MorphingDialog>.`);
  }
  return context;
}

export interface MorphingDialogProps {
  /** Card content rendered inside the shared-element trigger button. */
  trigger: React.ReactNode;
  /** Full dialog content revealed after the trigger expands. */
  children: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog requests an open state change. */
  onOpenChange?: (open: boolean) => void;
  /** Close when the scrim is clicked. Defaults to true. */
  closeOnScrimClick?: boolean;
  /** Accessible label for the built-in close button. Defaults to "Close dialog". */
  closeLabel?: string;
  /** Classes merged onto the trigger button wrapper. */
  triggerClassName?: string;
  /** Classes merged onto the dialog surface. */
  className?: string;
}

/**
 * MorphingDialog — a trigger card that expands into a modal through a
 * shared-element `layoutId`, with inner title/meta/hero parts travelling
 * along. Content fades in after the container settles; closing morphs back
 * and can be interrupted by reopening.
 *
 * The modal traps focus, restores it to the trigger, locks body scroll while
 * compensating for the scrollbar, closes on Escape and scrim click, scrolls
 * internally on small screens, and can be dragged down to dismiss on touch.
 */
export function MorphingDialog({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnScrimClick = true,
  closeLabel = "Close dialog",
  triggerClassName,
  className,
}: MorphingDialogProps) {
  const reduced = usePrefersReducedMotion();
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "MorphingDialog",
  });

  const baseId = React.useId().replace(/:/g, "");
  const ids = React.useMemo<MorphingDialogIds>(
    () => ({
      surface: `${baseId}-surface`,
      title: `${baseId}-title`,
      description: `${baseId}-description`,
      meta: `${baseId}-meta`,
      hero: `${baseId}-hero`,
    }),
    [baseId]
  );

  const [hasTitle, setHasTitle] = React.useState(false);
  const [hasDescription, setHasDescription] = React.useState(false);

  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLDivElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const dragControls = useDragControls();
  const wasOpenRef = React.useRef(isOpen);

  useScrollLock(isOpen);
  useEscapeKey(isOpen, setIsOpen);
  useFocusTrap(contentRef, isOpen);

  // Return focus to the trigger when the dialog closes. The trigger becomes
  // `inert` while open, so capture it by ref rather than reading
  // `document.activeElement` after the inert commit has already blurred it.
  React.useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const timer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(timer);
  }, [isOpen]);

  const context = React.useMemo<MorphingDialogContextValue>(
    () => ({
      ids,
      inModal: false,
      registerTitle: setHasTitle,
      registerDescription: setHasDescription,
    }),
    [ids]
  );

  const modalContext = React.useMemo<MorphingDialogContextValue>(
    () => ({
      ids,
      inModal: true,
      registerTitle: setHasTitle,
      registerDescription: setHasDescription,
    }),
    [ids]
  );

  const handleDragEnd = React.useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (
        shouldDismissSheetDrag({
          offsetY: info.offset.y,
          velocityY: info.velocity.y,
          distance: motionMetrics.sheetDismissDistance,
          velocity: motionMetrics.sheetDismissVelocity,
        })
      ) {
        setIsOpen(false);
      }
    },
    [setIsOpen]
  );

  return (
    <MotionProvider features={domMax}>
      <MorphingDialogContext.Provider value={context}>
        <m.div
          ref={triggerRef}
          role="button"
          tabIndex={0}
          layoutId={reduced ? undefined : ids.surface}
          layout={reduced ? false : true}
          transition={reduced ? transitions.instant : transitions.layout}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-hidden={isOpen || undefined}
          inert={isOpen || undefined}
          onClick={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setIsOpen(true);
            }
          }}
          className={cn(
            "relative block w-full cursor-pointer rounded-xl border-0 bg-transparent p-0 text-left text-inherit shadow-sm",
            focusRing,
            triggerClassName
          )}
          style={{
            // Keep the radius as an inline token so Motion's layout projection
            // leaves it intact. Shadows stay in a class: Motion's box-shadow
            // scale corrector cannot parse CSS variable references.
            borderRadius: "var(--radius-xl)",
          }}
        >
          {trigger}
        </m.div>
      </MorphingDialogContext.Provider>

      <Portal>
        <AnimatePresence>
          {isOpen ? (
            <m.div
              key={`${baseId}-scrim`}
              aria-hidden="true"
              data-slot="morphing-dialog-scrim"
              className="fixed inset-0 z-modal bg-foreground/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? transitions.instant : transitions.scrim}
              style={{ pointerEvents: isOpen ? "auto" : "none" }}
              onClick={() => {
                if (closeOnScrimClick) setIsOpen(false);
              }}
            />
          ) : null}
        </AnimatePresence>

        <div className="pointer-events-none fixed inset-0 z-modal flex items-end justify-center p-2 sm:items-center sm:p-4">
          <AnimatePresence>
            {isOpen ? (
              <m.div
                key={`${baseId}-surface`}
                ref={contentRef}
                data-slot="morphing-dialog-surface"
                role="dialog"
                aria-modal="true"
                aria-labelledby={hasTitle ? ids.title : undefined}
                aria-describedby={hasDescription ? ids.description : undefined}
                layoutId={reduced ? undefined : ids.surface}
                layout={reduced ? false : true}
                transition={reduced ? transitions.instant : transitions.layout}
                drag="y"
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={0.18}
                dragMomentum={false}
                dragSnapToOrigin
                onDragEnd={handleDragEnd}
                className={cn(
                  "pointer-events-auto relative flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden",
                  "rounded-2xl border border-line bg-surface text-foreground shadow-xl",
                  "sm:max-h-[min(85dvh,46rem)] sm:max-w-2xl",
                  className
                )}
                style={{
                  borderRadius: "var(--radius-2xl)",
                }}
              >
                <MorphingDialogContext.Provider value={modalContext}>
                  <div
                    aria-hidden="true"
                    data-slot="morphing-dialog-handle"
                    onPointerDown={(event) => {
                      if (
                        typeof event.button === "number" &&
                        event.button !== 0
                      ) {
                        return;
                      }
                      dragControls.start(event);
                    }}
                    className="flex h-11 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:hidden"
                  >
                    <span className="h-1 w-10 rounded-full bg-line-strong" />
                  </div>

                  <button
                    ref={closeButtonRef}
                    type="button"
                    aria-label={closeLabel}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "absolute right-3 top-3 z-20 inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface/90 text-muted backdrop-blur-xs transition-colors duration-base ease-standard hover:bg-soft hover:text-foreground",
                      "sm:right-4 sm:top-4",
                      focusRing
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="size-4"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    <m.div
                      data-slot="morphing-dialog-body"
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        reduced
                          ? transitions.instant
                          : {
                              ...transitions.reveal,
                              delay: motionMetrics.dialogRevealDelay,
                            }
                      }
                    >
                      {children}
                    </m.div>
                  </div>
                </MorphingDialogContext.Provider>
              </m.div>
            ) : null}
          </AnimatePresence>
        </div>
      </Portal>
    </MotionProvider>
  );
}

type MotionElementAttributes<T extends HTMLElement> = Omit<
  React.HTMLAttributes<T>,
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onDragEnter"
  | "onDragExit"
  | "onDragLeave"
  | "onDragOver"
  | "onDrop"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onTransitionEnd"
>;

export interface MorphingDialogTitleProps
  extends MotionElementAttributes<HTMLHeadingElement> {
  /** Element type for the title. Defaults to `h2`. */
  as?: "h1" | "h2" | "h3" | "h4";
}

/**
 * Shared dialog title. Place one in both the trigger card and the dialog
 * body and Motion animates it between the two positions.
 */
export const MorphingDialogTitle = React.forwardRef<
  HTMLHeadingElement,
  MorphingDialogTitleProps
>(function MorphingDialogTitle(
  { className, id, as = "h2", children, style, ...props },
  ref
) {
  const { ids, inModal, registerTitle } = useMorphingDialogContext(
    "MorphingDialogTitle"
  );
  const reduced = usePrefersReducedMotion();
  const resolvedId = inModal ? id ?? ids.title : id;

  React.useEffect(() => {
    if (!inModal) return;
    registerTitle(true);
    return () => registerTitle(false);
  }, [inModal, registerTitle]);

  const Component: React.ElementType =
    as === "h1" ? m.h1 : as === "h3" ? m.h3 : as === "h4" ? m.h4 : m.h2;

  return (
    <Component
      ref={ref}
      id={resolvedId}
      layoutId={reduced ? undefined : ids.title}
      layout={reduced ? false : "position"}
      transition={reduced ? transitions.instant : transitions.layout}
      className={cn(
        "text-balance text-lg font-medium tracking-[-0.015em] text-foreground sm:text-xl",
        className
      )}
      style={{ borderRadius: "var(--radius-sm)", ...style }}
      {...props}
    >
      {children}
    </Component>
  );
});

export type MorphingDialogDescriptionProps =
  MotionElementAttributes<HTMLParagraphElement>;

/** Shared dialog description; registers `aria-describedby` in the modal. */
export const MorphingDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  MorphingDialogDescriptionProps
>(function MorphingDialogDescription(
  { className, id, children, style, ...props },
  ref
) {
  const { ids, inModal, registerDescription } = useMorphingDialogContext(
    "MorphingDialogDescription"
  );
  const reduced = usePrefersReducedMotion();
  const resolvedId = inModal ? id ?? ids.description : id;

  React.useEffect(() => {
    if (!inModal) return;
    registerDescription(true);
    return () => registerDescription(false);
  }, [inModal, registerDescription]);

  return (
    <m.p
      ref={ref}
      id={resolvedId}
      layoutId={reduced ? undefined : ids.description}
      layout={reduced ? false : "position"}
      transition={reduced ? transitions.instant : transitions.layout}
      className={cn("text-sm leading-6 text-muted", className)}
      style={{ borderRadius: "var(--radius-sm)", ...style }}
      {...props}
    >
      {children}
    </m.p>
  );
});

export type MorphingDialogMetaProps = MotionElementAttributes<HTMLDivElement>;

/** Shared metadata row (version, status, timestamps) that travels on open. */
export const MorphingDialogMeta = React.forwardRef<
  HTMLDivElement,
  MorphingDialogMetaProps
>(function MorphingDialogMeta({ className, style, ...props }, ref) {
  const { ids } = useMorphingDialogContext("MorphingDialogMeta");
  const reduced = usePrefersReducedMotion();

  return (
    <m.div
      ref={ref}
      layoutId={reduced ? undefined : ids.meta}
      layout={reduced ? false : "position"}
      transition={reduced ? transitions.instant : transitions.layout}
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted",
        className
      )}
      style={{ borderRadius: "var(--radius-sm)", ...style }}
      {...props}
    />
  );
});

export type MorphingDialogHeroProps = MotionElementAttributes<HTMLDivElement>;

/** Shared hero/media block that expands with the dialog surface. */
export const MorphingDialogHero = React.forwardRef<
  HTMLDivElement,
  MorphingDialogHeroProps
>(function MorphingDialogHero({ className, style, ...props }, ref) {
  const { ids } = useMorphingDialogContext("MorphingDialogHero");
  const reduced = usePrefersReducedMotion();

  return (
    <m.div
      ref={ref}
      layoutId={reduced ? undefined : ids.hero}
      transition={reduced ? transitions.instant : transitions.layout}
      className={cn("overflow-hidden", className)}
      style={{
        borderRadius: "var(--radius-lg)",
        ...style,
      }}
      {...props}
    />
  );
});
