"use client";
import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import {
  Backdrop,
  Portal,
  useEscapeKey,
  useFocusTrap,
  useReturnFocus,
  useScrollLock,
} from "../lib/overlay";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { Button } from "./button";

/**
 * Dialog — a modal that traps focus, locks scroll and auto-dismisses.
 *
 * ```
 * <Dialog defaultOpen>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Confirm</DialogTitle>
 *       <DialogDescription>This cannot be undone.</DialogDescription>
 *     </DialogHeader>
 *     <DialogBody>…</DialogBody>
 *     <DialogFooter>…</DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string | undefined;
  setTitleId: (id: string | undefined) => void;
  descriptionId: string | undefined;
  setDescriptionId: (id: string | undefined) => void;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const DialogCtx = React.createContext<DialogContextValue | null>(null);

function useDialog(name: string): DialogContextValue {
  const ctx = React.useContext(DialogCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <Dialog>.`);
  return ctx;
}

export interface DialogProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Dialog({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: DialogProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Dialog",
  });

  const [titleId, setTitleId] = React.useState<string | undefined>();
  const [descriptionId, setDescriptionId] = React.useState<string | undefined>();

  const contentRef = React.useRef<HTMLDivElement | null>(null);

  const ctx = React.useMemo<DialogContextValue>(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      titleId,
      setTitleId,
      descriptionId,
      setDescriptionId,
      contentRef,
    }),
    [isOpen, setIsOpen, titleId, descriptionId]
  );

  return <DialogCtx.Provider value={ctx}>{children}</DialogCtx.Provider>;
}

export interface DialogTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge trigger styling onto an existing element (Button, IconButton…). */
  asChild?: boolean;
}

export function DialogTrigger({
  className,
  asChild,
  children,
  ...props
}: DialogTriggerProps) {
  const { open, setOpen } = useDialog("DialogTrigger");

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      "aria-expanded"?: boolean;
      onClick?: (e: React.MouseEvent) => void;
    }>;
    return React.cloneElement(child, {
      "aria-expanded": open,
      onClick: (event: React.MouseEvent) => {
        child.props.onClick?.(event);
        setOpen(true);
      },
    });
  }

  return (
    <Button
      type="button"
      className={className}
      aria-expanded={open}
      onClick={() => setOpen(true)}
      {...props}
    >
      {children}
    </Button>
  );
}

export interface DialogContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Custom padding scale. */
  padding?: "sm" | "md";
  /**
   * Mode of the surface. `dialog` centers over a dimmed page, `drawer`
   * slides up from the bottom, `sheet` slides in from a `side`.
   */
  variant?: "dialog" | "drawer" | "sheet";
  /** Slide edge for `variant="sheet"`. */
  side?: "left" | "right";
}

export function DialogContent({
  className,
  padding = "md",
  variant = "dialog",
  side = "right",
  children,
  ...props
}: DialogContentProps) {
  const { open, setOpen, titleId, descriptionId, contentRef } = useDialog(
    "DialogContent"
  );

  useScrollLock(open);
  useEscapeKey(open, setOpen);
  useFocusTrap(contentRef, open);
  useReturnFocus(open);

  if (!open) return null;

  const surfaceClass =
    variant === "dialog"
      ? cn(
          "w-full max-w-lg rounded-2xl animate-scale-in",
          padding === "sm" ? "p-4" : "p-6"
        )
      : variant === "drawer"
        ? cn(
            "w-full max-w-2xl rounded-t-2xl border-b-0 p-6 sm:p-8",
            "animate-slide-up"
          )
        : cn(
            "h-full max-h-screen w-full max-w-md overflow-y-auto p-6 rounded-none",
            "animate-slide-in-left",
            side === "right" && "ms-auto animate-slide-in-right-full"
          );

  return (
    <Portal>
      <div
        className={cn(
          "fixed inset-0 z-modal",
          variant === "dialog" && "grid place-items-center p-4",
          variant === "drawer" && "flex items-end",
          variant === "sheet" && "flex"
        )}
      >
        <Backdrop onClick={() => setOpen(false)} />
        <div
          ref={contentRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          className={cn(
            "relative z-modal border border-line bg-surface text-foreground",
            surfaceClass,
            className
          )}
          {...props}
        >
          {children}
          <DialogClose
            aria-label="Close dialog"
            className="absolute right-4 top-4"
          />
        </div>
      </div>
    </Portal>
  );
}

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1.5", className)} {...props} />;
}

export function DialogTitle({
  className,
  id,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { id?: string }) {
  const { setTitleId } = useDialog("DialogTitle");
  const generatedId = useLabelId(id);
  const resolved = id ?? `${generatedId}-title`;

  React.useEffect(() => {
    setTitleId(resolved);
    return () => setTitleId(undefined);
  }, [resolved, setTitleId]);

  return (
    <h2
      id={resolved}
      className={cn(
        "text-lg font-medium tracking-[-0.01em] text-foreground",
        className
      )}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const { setDescriptionId } = useDialog("DialogDescription");
  const generatedId = useLabelId();
  const resolved = `${generatedId}-description`;

  React.useEffect(() => {
    setDescriptionId(resolved);
    return () => setDescriptionId(undefined);
  }, [resolved, setDescriptionId]);

  return (
    <p
      id={resolved}
      className={cn("text-sm leading-6 text-muted", className)}
      {...props}
    />
  );
}

export function DialogBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4", className)} {...props} />;
}

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  );
}

export interface DialogCloseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge onto an existing element (e.g. a Button). */
  asChild?: boolean;
}

export function DialogClose({
  className,
  asChild,
  children,
  ...props
}: DialogCloseProps) {
  const { setOpen } = useDialog("DialogClose");

  const classes = cn(focusRing, className);

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      className?: string;
      onClick?: React.MouseEventHandler;
    }>;
    return React.cloneElement(child, {
      className: cn(classes, child.props.className),
      onClick: (event: React.MouseEvent) => {
        child.props.onClick?.(event);
        setOpen(false);
      },
    });
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(false)}
      className={cn(
        "rounded-md p-2 text-faint transition-colors hover:bg-soft hover:text-foreground",
        classes,
        className
      )}
      {...props}
    >
      {children ?? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="size-4"
        >
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}