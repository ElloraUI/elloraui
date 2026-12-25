/** Pure gesture decision helpers for `MorphingDialog`. */

export interface SheetDismissInput {
  /** Vertical drag offset in pixels (positive = downward). */
  offsetY: number;
  /** Vertical release velocity in pixels per second. */
  velocityY: number;
  /** Distance threshold in pixels. */
  distance: number;
  /** Velocity threshold in pixels per second. */
  velocity: number;
}

/** Decide whether releasing a downward sheet drag should dismiss the dialog. */
export function shouldDismissSheetDrag({
  offsetY,
  velocityY,
  distance,
  velocity,
}: SheetDismissInput): boolean {
  if (offsetY <= 0) return false;
  return offsetY >= distance || velocityY >= velocity;
}
