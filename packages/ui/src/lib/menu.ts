import * as React from "react";

/**
 * Roving focus — keyboard navigation shared by tablists, menus and menubars.
 *
 * One element owns `tabindex="0"` at a time; arrows move it and set
 * `data-roving-active` so components can style the active row without
 * duplicate keyboard logic.
 */

export interface RovingFocusOptions {
  /** The interactive container (role="menu" | role="tablist" | …). */
  containerRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
  /** CSS selector matching the focusable items inside the container. */
  itemSelector: string;
  orientation?: "horizontal" | "vertical";
  /** Invoked when an item is "chosen" via Enter / Space. */
  onSelect?: (index: number) => void;
}

export interface RovingFocus {
  activeIndex: number;
  /** Focus the item at `index` (blocking native scroll where needed). */
  focusItem: (index: number, scroll?: boolean) => void;
}

/** Move within bounds, wrapping at the ends like native menus. */
function constrain(index: number, length: number): number {
  if (length === 0) return 0;
  return ((index % length) + length) % length;
}

/**
 * Wires `tabindex`, arrow-key movement, Home/End and Enter/Space selection
 * onto a list of items. The list is re-queried on every keypress so items
 * that mount/unmount (menus) stay in sync.
 */
export function useRovingFocus<T extends HTMLElement = HTMLElement>({
  containerRef,
  enabled,
  itemSelector,
  orientation = "vertical",
  onSelect,
}: RovingFocusOptions): RovingFocus {  const [activeIndex, setActiveIndex] = React.useState(0);

  const getItems = React.useCallback(
    () =>
      Array.from(
        containerRef.current?.querySelectorAll<T>(itemSelector) ?? []
      ).filter((node) => !node.hasAttribute("aria-disabled")),
    [containerRef, itemSelector]
  );

  const syncTabIndex = React.useCallback(
    (index: number, scroll = false) => {
      const items = getItems();
      items.forEach((item, i) => {
        item.tabIndex = i === index ? 0 : -1;
        item.setAttribute("data-roving-active", i === index ? "true" : "false");
      });
      const target = items[index];
      if (target && scroll) {
        target.focus({ preventScroll: true });
        (target as HTMLElement).scrollIntoView?.({ block: "nearest" });
      }
    },
    [getItems]
  );

  const focusItem = React.useCallback(
    (index: number, scroll = true) => {
      const items = getItems();
      const clamped = constrain(index, items.length);
      setActiveIndex(clamped);
      syncTabIndex(clamped, scroll);
    },
    [getItems, syncTabIndex]
  );

  React.useEffect(() => {
    if (!enabled) return;

    const container = containerRef.current;
    // Initialize the roving tab-index when the container is already mounted.
    // Portal-rendered containers mount a frame later; the listener below is
    // attached to `document` so it still works once they appear.
    if (container) syncTabIndex(activeIndex, false);

    const onKeyDown = (event: KeyboardEvent) => {
      const container = containerRef.current;
      if (
        !container ||
        !(event.target instanceof Node) ||
        !container.contains(event.target)
      ) {
        return;
      }
      const items = getItems();
      if (items.length === 0) return;

      const current = items.findIndex((item) => document.activeElement === item);
      const move = (delta: number) => {
        event.preventDefault();
        focusItem(current === -1 ? 0 : current + delta);
      };

      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          if (event.key === "ArrowRight" && orientation === "vertical") return;
          if (event.key === "ArrowDown" && orientation !== "vertical") return;
          move(1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
          if (event.key === "ArrowLeft" && orientation === "vertical") return;
          if (event.key === "ArrowUp" && orientation !== "vertical") return;
          move(-1);
          break;
        case "Home":
          event.preventDefault();
          focusItem(0);
          break;
        case "End":
          event.preventDefault();
          focusItem(items.length - 1);
          break;
        case "Enter":
        case " ":
          // Only claim the key when an item already has focus.
          if (current !== -1) {
            event.preventDefault();
            onSelect?.(current);
          }
          break;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, containerRef, getItems, focusItem, onSelect, orientation, activeIndex, syncTabIndex]);

  return { activeIndex, focusItem };
}