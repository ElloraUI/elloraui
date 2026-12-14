import {
  AuthPreview,
  SearchBlockPreview,
  SettingsPreview,
  StatsBlockPreview,
} from "../templates/previews";

import { HeroArch } from "./hero-arch";
import { HeroAurora } from "./hero-aurora";
import { HeroBeams } from "./hero-beams";
import { HeroDotField } from "./hero-dot-field";

interface BlockPreviewProps {
  slug: string;
  compact?: boolean;
}

/**
 * One switch so the catalogue, detail panel and docs all render the same
 * preview for a block slug.
 */
export function BlockPreview({ slug, compact = false }: BlockPreviewProps) {
  switch (slug) {
    case "hero-arch":
      return <HeroArch compact={compact} headingLevel={2} />;
    case "hero-beams":
      return <HeroBeams compact={compact} headingLevel={2} />;
    case "hero-dot-field":
      return <HeroDotField compact={compact} headingLevel={2} />;
    case "hero-aurora":
      return <HeroAurora compact={compact} headingLevel={2} />;
    case "authentication":
      return <AuthPreview />;
    case "settings":
      return <SettingsPreview />;
    case "stats":
      return <StatsBlockPreview />;
    case "search":
      return <SearchBlockPreview />;
    default:
      return null;
  }
}
