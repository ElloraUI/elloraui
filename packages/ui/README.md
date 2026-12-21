# @elloraui/ui

Monochrome, accessible React components for Tailwind CSS v4.

- Typed props that extend the native element attributes
- Light and dark tokens in one stylesheet
- Keyboard interaction and ARIA built in
- ESM and CommonJS builds with TypeScript declarations
- No provider, no proprietary runtime

## Install

```bash
pnpm add @elloraui/ui
```

React 19 and Tailwind CSS v4 are required.

Import the stylesheet once, after Tailwind:

```css
/* app/globals.css */
@import "tailwindcss";
@import "@elloraui/ui/styles.css";
```

Tailwind v4 ignores `node_modules` by default. The published stylesheet
includes an `@source` directive for the package output, so component classes
are generated without extra configuration.

## Use

```tsx
import { Button, Input, Label } from "@elloraui/ui";

export function InviteForm() {
  return (
    <form className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" />
      </div>
      <Button type="submit">Send invite</Button>
    </form>
  );
}
```

## Components

| Area | Components |
| --- | --- |
| Actions | Button, IconButton, ButtonGroup, MagneticButton, ShimmerBorderButton, HoldToConfirmButton, SlideToConfirm, AsyncButton, CopyButton, SplitButton, SpeedDialFab, ReactionButton |
| Forms | Input, Textarea, Checkbox, Switch, Radio, Select, Label |
| Navigation | Tabs, Breadcrumb, Pagination, Menubar, FloatingNavbar, NotchNavbar, DynamicIslandNav, SlidingTabs, Dock, BottomTabBar, ExpandingSidebarRail, FullscreenMenu, TocScrollSpy |
| Feedback | Alert, Progress, Toast, Spinner, Skeleton |
| Data display | Badge, Avatar, Table, DataTable |
| Cards | Card, TiltCard, SpotlightCard, ImageCard, FeatureCard, GlassCard, ProfileCard, StatsCard, ProductCard |
| 3D | Globe, Marquee3D, TiltCard3D, RingCarousel, ExplodedLayers |
| Hero backgrounds | AuroraBackground, DitherBackground, DotFieldBackground, FlowFieldBackground, GridSpotlightBackground, HalftoneBackground |
| Hero sections | HeroAurora, HeroDither, HeroDotField, HeroFlowField, HeroGridSpotlight, HeroHalftone |
| Layout | Separator, ScrollArea, Accordion, Collapsible |
| Overlays | Dialog, Drawer, Sheet, Popover, HoverCard, Tooltip, DropdownMenu |

The `0.3.0` release adds the 3D category (including the lazy WebGL Globe),
hero backgrounds and sections, and the expanded Navigation and Actions
families. The Cards family arrived in `0.2.0`. The package now exports 78
components across 11 categories; the original ten core components — Button,
Input, Textarea, Checkbox, Switch, Badge, Avatar, Separator, Tabs and Toast —
remain the validated baseline.

## Theming

Every color, radius, shadow, motion value and z-index is a CSS custom
property. Override tokens after the import:

```css
:root {
  --background: #fbfbfa;
  --foreground: #111113;
  --accent: #111113;
  --radius-lg: 0.75rem;
}
```

Dark mode is the same token set under `.dark` on `<html>`. No provider is
required.

## Copy the source instead

Prefer to own the files? The CLI writes the same components into your repo:

```bash
pnpm dlx @elloraui/cli add button
```

See [the documentation](https://elloraui.com/docs/getting-started/installation)
for both paths.

## Development

```bash
pnpm --filter @elloraui/ui build
pnpm --filter @elloraui/ui test
pnpm --filter @elloraui/ui typecheck
```

The build writes `dist/index.js`, `dist/index.cjs`, both declaration files
and `dist/styles.css`.

## License

MIT © ElloraUI. See [LICENSE](./LICENSE).
