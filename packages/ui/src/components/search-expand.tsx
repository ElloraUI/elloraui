"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { useClickOutside } from "../lib/overlay";

export interface SearchExpandProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "onChange" | "defaultValue" | "children" | "onSubmit"
  > {
  /** Controlled input value. */
  value?: string;
  /** Initial input value when uncontrolled. */
  defaultValue?: string;
  /** Called with the next value on every edit. */
  onValueChange?: (value: string) => void;
  /** Called when the query is submitted with Enter. */
  onSubmit?: (value: string) => void;
  /** Placeholder shown inside the field. */
  placeholder?: string;
  /** Accessible name for the search box. */
  searchLabel?: string;
  /** Single-key shortcut that opens and focuses the field (e.g. `"/"`). */
  hotkey?: string;
  /** Whether focusing the field expands it. Defaults to `true`. */
  expandOnFocus?: boolean;
  /** Called when the field expands or collapses. */
  onOpenChange?: (open: boolean) => void;
  /** Disable the field and its shortcut. */
  disabled?: boolean;
}

const COLLAPSED_CLIP =
  "inset(0 max(0px, calc(100% - 11rem)) 0 0 round 0.5rem)";
const EXPANDED_CLIP = "inset(0 0 0 0 round 0.5rem)";

/**
 * SearchExpand — a compact search field that unrolls from 11rem to its full
 * width on focus, using `clip-path` so no layout reflow is triggered.
 *
 * Escape collapses and blurs the field; a click outside collapses it only
 * when empty so typed queries are never hidden. An optional single-key
 * `hotkey` opens the field from anywhere on the page unless the user is
 * already typing in another control. Expanding/collapsing respects
 * `prefers-reduced-motion`, and every control keeps a 44px touch target.
 */
export const SearchExpand = React.forwardRef<HTMLDivElement, SearchExpandProps>(
  function SearchExpand(
    {
      value,
      defaultValue = "",
      onValueChange,
      onSubmit,
      placeholder = "Search",
      searchLabel = "Search",
      hotkey,
      expandOnFocus = true,
      onOpenChange,
      disabled = false,
      className,
      ...props
    },
    ref
  ) {
    const [query, setQuery] = useControllableState<string>({
      value,
      defaultValue,
      onChange: onValueChange,
      name: "SearchExpand",
    });
    const [expanded, setExpandedState] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const expandedRef = React.useRef(expanded);
    expandedRef.current = expanded;
    const queryRef = React.useRef(query);
    queryRef.current = query;
    const onOpenChangeRef = React.useRef(onOpenChange);
    onOpenChangeRef.current = onOpenChange;

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
        }
      },
      [ref]
    );

    const setExpanded = React.useCallback((next: boolean) => {
      if (expandedRef.current === next) return;
      expandedRef.current = next;
      setExpandedState(next);
      onOpenChangeRef.current?.(next);
    }, []);

    const expand = React.useCallback(() => {
      if (disabled) return;
      setExpanded(true);
    }, [disabled, setExpanded]);

    const collapse = React.useCallback(() => {
      setExpanded(false);
      inputRef.current?.blur();
    }, [setExpanded]);

    // Collapse on outside press only when there is nothing to lose.
    useClickOutside(
      rootRef,
      () => {
        if (queryRef.current.length === 0) collapse();
      },
      expanded
    );

    // Page-level single-key shortcut. Ignored while typing anywhere.
    React.useEffect(() => {
      if (!hotkey || disabled) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key !== hotkey) return;
        const target = event.target as HTMLElement | null;
        if (
          target &&
          (target.isContentEditable ||
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT")
        ) {
          return;
        }
        event.preventDefault();
        expand();
        inputRef.current?.focus();
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [disabled, expand, hotkey]);

    const clear = () => {
      setQuery("");
      inputRef.current?.focus();
    };

    return (
      <div
        ref={setRootRef}
        data-state={expanded ? "expanded" : "collapsed"}
        className={cn("relative h-11 w-full max-w-sm", className)}
        {...props}
      >
        <form
          role="search"
          aria-label={searchLabel}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit?.(query.trim());
          }}
          className={cn(
            "absolute inset-0 flex items-center overflow-hidden border border-line bg-surface",
            "transition-[border-color,clip-path] duration-slow ease-spring-soft motion-reduce:transition-none",
            "focus-within:border-foreground/50",
            "focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-foreground",
            disabled && "opacity-60"
          )}
          style={{ clipPath: expanded ? EXPANDED_CLIP : COLLAPSED_CLIP }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 z-[1] inline-flex size-5 items-center justify-center text-muted"
          >
            <Search className="size-4" />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            disabled={disabled}
            placeholder={placeholder}
            aria-label={searchLabel}
            autoComplete="off"
            spellCheck={false}
            onFocus={() => {
              if (expandOnFocus) expand();
            }}
            onChange={(event) => {
              expand();
              setQuery(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                collapse();
              }
            }}
            className={cn(
              "h-full w-full min-w-0 bg-transparent pl-10 pr-3 text-sm text-foreground outline-none",
              "placeholder:text-faint",
              "[&::-webkit-search-cancel-button]:appearance-none",
              expanded && (query || hotkey ? "pr-20" : "pr-4")
            )}
          />
          {expanded && query ? (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className={cn(
                "absolute right-1 inline-flex size-11 items-center justify-center rounded-md text-muted",
                "transition-colors duration-fast hover:text-foreground",
                focusRing
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : expanded && hotkey ? (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 inline-flex h-6 min-w-6 items-center justify-center rounded border border-line bg-soft px-1.5 font-mono text-[11px] text-faint"
            >
              {hotkey}
            </kbd>
          ) : null}
          <button type="submit" className="sr-only" tabIndex={-1}>
            Search
          </button>
        </form>
      </div>
    );
  }
);
