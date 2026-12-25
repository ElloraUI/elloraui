/** Pure view-order helpers for `MorphingPanel`. */

export type PanelDirection = "forward" | "backward";

export interface PanelViewLike {
  /** Stable view id. */
  id: string;
}

/** Resolve transition direction from an explicit prop or list order. */
export function resolvePanelDirection(
  views: readonly PanelViewLike[],
  previousView: string | null,
  nextView: string,
  explicit?: PanelDirection
): PanelDirection {
  if (explicit) return explicit;
  if (!previousView || previousView === nextView) return "forward";

  const previousIndex = views.findIndex((view) => view.id === previousView);
  const nextIndex = views.findIndex((view) => view.id === nextView);

  if (previousIndex === -1 || nextIndex === -1) return "forward";
  return nextIndex >= previousIndex ? "forward" : "backward";
}
