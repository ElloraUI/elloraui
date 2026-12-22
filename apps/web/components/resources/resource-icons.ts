import { Blocks, BookOpen, ListTree } from "lucide-react";

import type { ResourceCategoryId } from "@/config/resources";

export const resourceCategoryIcons = {
  guides: BookOpen,
  recipes: Blocks,
  reference: ListTree,
} satisfies Record<ResourceCategoryId, typeof BookOpen>;
