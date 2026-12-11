import {
  BellRing,
  Compass,
  Layers,
  MousePointerClick,
  PanelsTopLeft,
  SquareStack,
  Table2,
  TextCursorInput,
  type LucideIcon,
} from "lucide-react";

import type { ComponentCategory } from "../config/registry";

/** A missing category is a compile error, not an empty slot in the sidebar. */
export const categoryIcons: Record<ComponentCategory, LucideIcon> = {
  Actions: MousePointerClick,
  Forms: TextCursorInput,
  Navigation: Compass,
  Feedback: BellRing,
  "Data Display": Table2,
  Cards: SquareStack,
  Layout: PanelsTopLeft,
  Overlays: Layers,
};
