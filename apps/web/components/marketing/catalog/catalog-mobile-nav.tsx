"use client";

import { LayoutGrid, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import type { CatalogView } from "@/lib/catalog-view";
import type { ComponentGroup } from "@/lib/catalog";

import { CatalogSidebar } from "./catalog-sidebar";

interface CatalogMobileNavProps {
  groups: ComponentGroup[];
  total: number;
  activeView?: CatalogView;
}

export function CatalogMobileNav({
  groups,
  total,
  activeView,
}: CatalogMobileNavProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        className="catalog-pressable flex h-11 w-full items-center justify-between gap-3 border border-line bg-surface px-3 text-left text-sm font-medium text-foreground hover:border-line-strong active:bg-soft"
      >
        <span className="flex items-center gap-2">
          <LayoutGrid aria-hidden="true" className="size-4 text-muted" />
          Browse components
        </span>

        <span className="font-mono text-[10px] tabular-nums text-muted">
          {total}
        </span>
      </button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setOpen(false);
          }
        }}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-[min(86vw,320px)] max-w-none border-0 border-e border-line bg-background p-0 text-foreground shadow-xl backdrop:bg-background/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <h2 id={titleId} className="text-sm font-medium">
              Browse components
            </h2>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close component browser"
              className="catalog-pressable flex size-11 items-center justify-center text-muted hover:bg-soft hover:text-foreground active:bg-soft-strong"
            >
              <X aria-hidden="true" className="size-[18px]" />
            </button>
          </div>

          <div className="scroll-area min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-2 p-3 [-webkit-overflow-scrolling:touch]">
            <CatalogSidebar
              groups={groups}
              total={total}
              variant="drawer"
              activeView={activeView}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
