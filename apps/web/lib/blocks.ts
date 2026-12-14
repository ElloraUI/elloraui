import { blockSources } from "@/content.generated/blocks";
import type { BlockEntry } from "@/config/blocks";

/**
 * The block detail shows the real source file, so what visitors copy is
 * exactly what the registry ships. Inline code is kept for the original
 * blocks that predate the registry.
 */
export function getBlockCode(block: BlockEntry): string {
  if (block.code) return block.code;

  return blockSources[block.slug] ?? "";
}
