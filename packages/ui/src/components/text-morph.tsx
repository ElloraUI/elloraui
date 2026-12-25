"use client";

import * as React from "react";
import { AnimatePresence, domLayout, m } from "motion/react";

import { visuallyHidden } from "../lib/a11y";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  motionMetrics,
  MotionProvider,
  transitions,
} from "../lib/motion-transitions";
import { clampStagger } from "../lib/physics";
import {
  createGraphemeTokens,
  reconcileGraphemes,
  segmentGraphemes,
  type StableGrapheme,
} from "../lib/text-morph";

interface MorphToken extends StableGrapheme {
  /** True for graphemes added by the latest text change. */
  fresh: boolean;
}

type GroupKind = "word" | "space" | "newline";

interface RawGroup {
  kind: GroupKind;
  tokens: MorphToken[];
}

interface KeyedGroup extends RawGroup {
  key: string;
}

interface PreviousGroup {
  key: string;
  kind: GroupKind;
  ids: Set<string>;
}

function groupTokens(tokens: readonly MorphToken[]): RawGroup[] {
  const groups: RawGroup[] = [];
  let word: MorphToken[] | null = null;

  const flushWord = () => {
    if (word && word.length > 0) {
      groups.push({ kind: "word", tokens: word });
    }
    word = null;
  };

  for (const token of tokens) {
    if (token.char === "\n") {
      flushWord();
      groups.push({ kind: "newline", tokens: [token] });
    } else if (/\s/.test(token.char)) {
      flushWord();
      groups.push({ kind: "space", tokens: [token] });
    } else {
      if (!word) word = [];
      word.push(token);
    }
  }

  flushWord();
  return groups;
}

function assignGroupKeys(
  groups: readonly RawGroup[],
  previous: readonly PreviousGroup[],
  createKey: () => string
): KeyedGroup[] {
  const used = new Set<number>();

  return groups.map((group) => {
    const ids = new Set(group.tokens.map((token) => token.id));
    let bestIndex = -1;
    let bestScore = 0;

    previous.forEach((candidate, index) => {
      if (used.has(index) || candidate.kind !== group.kind) return;
      let score = 0;
      for (const id of ids) {
        if (candidate.ids.has(id)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    if (bestIndex >= 0) {
      used.add(bestIndex);
      return { ...group, key: previous[bestIndex].key };
    }

    return { ...group, key: createKey() };
  });
}

export interface TextMorphProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text to display. Changes are diffed by grapheme and animated in place. */
  text: string;
  /** Element type for the root. Defaults to `span`. */
  as?: React.ElementType;
  /**
   * Delay in milliseconds between newly added characters (clamped 0–40).
   * Defaults to 12ms.
   */
  stagger?: number;
  /**
   * Announce text changes through a polite live region. Leave false for
   * decorative or rapidly changing labels so screen readers are not spammed.
   */
  announce?: boolean;
}

/**
 * TextMorph — in-house grapheme diffing with shared-identity Motion layout
 * animations. Characters that survive a text change glide to their new
 * positions, added characters fade and lift in, and removed characters fade
 * out. The full string is always exposed to assistive technology while the
 * animated glyph spans are hidden.
 */
export const TextMorph = React.forwardRef<HTMLElement, TextMorphProps>(
  function TextMorph(
    {
      text,
      as: Root = "span",
      stagger = motionMetrics.textMorphStaggerMs,
      announce = false,
      className,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const idCounter = React.useRef(0);
    const createId = React.useCallback(() => `tm-${idCounter.current++}`, []);
    const groupKeyCounter = React.useRef(0);
    const createGroupKey = React.useCallback(
      () => `tg-${groupKeyCounter.current++}`,
      []
    );
    const previousGroupsRef = React.useRef<PreviousGroup[]>([]);

    const [tokens, setTokens] = React.useState<MorphToken[]>(() =>
      createGraphemeTokens(text, createId).map((token) => ({
        ...token,
        fresh: false,
      }))
    );
    const [renderedText, setRenderedText] = React.useState(text);

    if (text !== renderedText) {
      const previousIds = new Set(tokens.map((token) => token.id));
      const next = reconcileGraphemes(
        tokens,
        segmentGraphemes(text),
        createId
      ).map((token) => ({
        ...token,
        fresh: !previousIds.has(token.id),
      }));

      setTokens(next);
      setRenderedText(text);
    }

    const staggerStep = clampStagger(stagger) / 1000;
    const shouldAnimate = !reduced;

    const rawGroups = groupTokens(tokens);
    const groups = assignGroupKeys(
      rawGroups,
      previousGroupsRef.current,
      createGroupKey
    );
    previousGroupsRef.current = groups.map((group) => ({
      key: group.key,
      kind: group.kind,
      ids: new Set(group.tokens.map((token) => token.id)),
    }));

    const tokenIndexes = new Map<string, number>();
    tokens.forEach((token, index) => tokenIndexes.set(token.id, index));

    const renderChar = (token: MorphToken, key: string = token.id) => {
      const index = tokenIndexes.get(token.id) ?? 0;
      const delay = token.fresh
        ? Math.min(index, motionMetrics.textMorphStaggerCap) * staggerStep
        : 0;

      return (
        <m.span
          key={key}
          data-slot="text-morph-char"
          className="inline-block whitespace-pre align-top"
          layout={shouldAnimate ? "position" : false}
          initial={
            shouldAnimate
              ? { opacity: 0, y: motionMetrics.textMorphLift }
              : false
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            shouldAnimate
              ? {
                  opacity: 0,
                  y: -motionMetrics.textMorphLift,
                  transition: transitions.exit,
                }
              : { opacity: 0, transition: transitions.instant }
          }
          transition={
            shouldAnimate
              ? {
                  ...transitions.character,
                  delay,
                }
              : transitions.instant
          }
        >
          {token.char}
        </m.span>
      );
    };

    return (
      <MotionProvider features={domLayout}>
        <Root
          ref={ref}
          aria-live={announce ? "polite" : undefined}
          aria-atomic={announce ? true : undefined}
          className={cn(
            "inline-block max-w-full align-top",
            className
          )}
          {...props}
        >
          <span className={visuallyHidden}>{text}</span>

          <m.span
            aria-hidden="true"
            data-slot="text-morph-visual"
            layout={shouldAnimate}
            transition={shouldAnimate ? transitions.layout : transitions.instant}
            className="inline-block max-w-full whitespace-pre-wrap align-top"
          >
            <AnimatePresence initial={false}>
              {groups.map((group) => {
                if (group.kind === "newline") {
                  return <br key={group.key} />;
                }

                if (group.kind === "space") {
                  return renderChar(group.tokens[0], group.key);
                }

                return (
                  <m.span
                    key={group.key}
                    data-slot="text-morph-word"
                    layout={shouldAnimate ? "position" : false}
                    initial={shouldAnimate ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={
                      shouldAnimate
                        ? { opacity: 0, transition: transitions.exit }
                        : { opacity: 0, transition: transitions.instant }
                    }
                    transition={
                      shouldAnimate ? transitions.base : transitions.instant
                    }
                    className="inline-block whitespace-nowrap align-top"
                  >
                    <AnimatePresence initial={false}>
                      {group.tokens.map((token) => renderChar(token))}
                    </AnimatePresence>
                  </m.span>
                );
              })}
            </AnimatePresence>
          </m.span>
        </Root>
      </MotionProvider>
    );
  }
);
