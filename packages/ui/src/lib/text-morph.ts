/**
 * Pure grapheme segmentation and longest-common-subsequence reconciliation
 * for `TextMorph`. Everything here is deterministic and DOM-free so the
 * matching logic can be unit-tested directly.
 */

export interface StableGrapheme {
  /** Stable identity preserved while this grapheme stays in the string. */
  id: string;
  /** The grapheme cluster itself (may be a surrogate pair, emoji or newline). */
  char: string;
}

export interface GraphemeMatch {
  /** Index in the previous grapheme array. */
  oldIndex: number;
  /** Index in the next grapheme array. */
  newIndex: number;
  /** The matched cluster. */
  char: string;
}

interface SegmenterLike {
  segment(input: string): Iterable<{ segment: string }>;
}

type SegmenterConstructor = new (
  locales?: string | string[],
  options?: { granularity: "grapheme" }
) => SegmenterLike;

/**
 * Split text into user-perceived characters using `Intl.Segmenter`.
 * Falls back to code points (`Array.from`) where Segmenter is unavailable,
 * which still keeps surrogate pairs intact.
 */
export function segmentGraphemes(text: string): string[] {
  if (!text) return [];

  const IntlWithSegmenter = Intl as unknown as {
    Segmenter?: SegmenterConstructor;
  };

  if (typeof IntlWithSegmenter.Segmenter === "function") {
    const segmenter = new IntlWithSegmenter.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }

  return Array.from(text);
}

/**
 * In-house longest-common-subsequence diff over grapheme arrays.
 * Returns matched index pairs in ascending order; unmatched old clusters are
 * removals and unmatched new clusters are additions.
 */
export function lcsGraphemeMatches(
  previous: readonly string[],
  next: readonly string[]
): GraphemeMatch[] {
  const rows = previous.length;
  const columns = next.length;
  if (rows === 0 || columns === 0) return [];

  const width = columns + 1;
  const table = new Uint32Array((rows + 1) * width);

  for (let row = 1; row <= rows; row += 1) {
    const oldChar = previous[row - 1];
    for (let column = 1; column <= columns; column += 1) {
      if (oldChar === next[column - 1]) {
        table[row * width + column] = table[(row - 1) * width + column - 1] + 1;
      } else {
        const up = table[(row - 1) * width + column];
        const left = table[row * width + column - 1];
        table[row * width + column] = up >= left ? up : left;
      }
    }
  }

  const matches: GraphemeMatch[] = [];
  let row = rows;
  let column = columns;

  while (row > 0 && column > 0) {
    if (previous[row - 1] === next[column - 1]) {
      matches.push({
        oldIndex: row - 1,
        newIndex: column - 1,
        char: next[column - 1],
      });
      row -= 1;
      column -= 1;
    } else if (
      table[(row - 1) * width + column] >= table[row * width + column - 1]
    ) {
      row -= 1;
    } else {
      column -= 1;
    }
  }

  matches.reverse();
  return matches;
}

/**
 * Reconcile the previous stable grapheme list with the next string.
 * Matched graphemes keep their ids so Motion can animate their positions;
 * added graphemes receive fresh ids from `createId`.
 */
export function reconcileGraphemes(
  previous: readonly StableGrapheme[],
  nextCharacters: readonly string[],
  createId: () => string
): StableGrapheme[] {
  const matches = lcsGraphemeMatches(
    previous.map((token) => token.char),
    nextCharacters
  );
  const idByNextIndex = new Map<number, string>();

  for (const match of matches) {
    idByNextIndex.set(match.newIndex, previous[match.oldIndex].id);
  }

  return nextCharacters.map((char, index) => ({
    id: idByNextIndex.get(index) ?? createId(),
    char,
  }));
}

/** Build the initial stable token list for a string. */
export function createGraphemeTokens(
  text: string,
  createId: () => string
): StableGrapheme[] {
  return segmentGraphemes(text).map((char) => ({ id: createId(), char }));
}
