import {
  BellRing,
  Compass,
  Cuboid,
  Grid3X3,
  Layers,
  LayoutTemplate,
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
  "3D": Cuboid,
  "Hero backgrounds": Grid3X3,
  "Hero sections": LayoutTemplate,
  Layout: PanelsTopLeft,
  Overlays: Layers,
};
