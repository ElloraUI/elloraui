export type ComponentTier = "free" | "pro";

export type ComponentCategory =
  | "Actions"
  | "Forms"
  | "Feedback"
  | "Navigation"
  | "Overlays"
  | "Layout"
  | "Data Display"
  | "Cards"
  | "Hero backgrounds"
  | "Hero sections";

export interface ComponentEntry {
  /** Stable unique id, also the docs slug. */
  slug: string;
  /** Display name. */
  name: string;
  /** One-line catalog description. */
  description: string;
  category: ComponentCategory;
  /** FREE by default; PRO reserved for the future paid catalog. */
  tier: ComponentTier;
  /**
   * Release that first shipped this component, e.g. "0.2.0".
   * Docs-only: the CLI registry builder does not read this field.
   */
  addedIn?: string;
  /** Search weight, higher first. */
  keywords: string[];
  href: string;
  /** Import command shown on the catalog / component page. */
  command: string;
}

export const componentCategories: ComponentCategory[] = [
  "Actions",
  "Forms",
  "Navigation",
  "Feedback",
  "Data Display",
  "Cards",
  "Hero backgrounds",
  "Hero sections",
  "Layout",
  "Overlays",
];

export const components: ComponentEntry[] = [
  {
    slug: "button",
    name: "Button",
    description:
      "Press it. A flexible action primitive with variants, sizes, loading states and ten tactile effects.",
    category: "Actions",
    tier: "free",
    keywords: ["action", "cta", "submit", "click", "variant", "effect", "liquid"],
    href: "/components/button",
    command: "pnpm dlx @elloraui/cli add button",
  },
  {
    slug: "icon-button",
    name: "Icon Button",
    description:
      "A square, single-action control for icons — close, more, search.",
    category: "Actions",
    tier: "free",
    keywords: ["icon", "action", "close", "more", "search"],
    href: "/components/icon-button",
    command: "pnpm dlx @elloraui/cli add icon-button",
  },
  {
    slug: "button-group",
    name: "Button Group",
    description:
      "Segmented actions — joined or spaced, horizontal or vertical.",
    category: "Actions",
    tier: "free",
    keywords: ["group", "segment", "toolbar", "attached", "split"],
    href: "/components/button-group",
    command: "pnpm dlx @elloraui/cli add button-group",
  },
  {
    slug: "badge",
    name: "Badge",
    description: "A compact label for statuses, counts and mini callouts.",
    category: "Data Display",
    tier: "free",
    keywords: ["label", "status", "pill", "chip", "count"],
    href: "/components/badge",
    command: "pnpm dlx @elloraui/cli add badge",
  },
  {
    slug: "input",
    name: "Input",
    description:
      "A text field with labels, hints, errors and focus that is always visible.",
    category: "Forms",
    tier: "free",
    keywords: ["field", "text", "form", "label", "password"],
    href: "/components/input",
    command: "pnpm dlx @elloraui/cli add input",
  },
  {
    slug: "switch",
    name: "Switch",
    description:
      "A binary toggle. Screen-reader friendly with a smooth thumb motion.",
    category: "Forms",
    tier: "free",
    keywords: ["toggle", "boolean", "checkbox", "on", "off"],
    href: "/components/switch",
    command: "pnpm dlx @elloraui/cli add switch",
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    description:
      "A selectable control with indeterminate support and checked icons.",
    category: "Forms",
    tier: "free",
    keywords: ["check", "toggle", "form", "multi"],
    href: "/components/checkbox",
    command: "pnpm dlx @elloraui/cli add checkbox",
  },
  {
    slug: "select",
    name: "Select",
    description:
      "A styled native select — keyboard-friendly in every context.",
    category: "Forms",
    tier: "free",
    keywords: ["dropdown", "option", "form", "menu"],
    href: "/components/select",
    command: "pnpm dlx @elloraui/cli add select",
  },
  {
    slug: "textarea",
    name: "Textarea",
    description:
      "Multi-line text input with a consistent hit-area scale.",
    category: "Forms",
    tier: "free",
    keywords: ["multiline", "paragraph", "message", "form", "notes"],
    href: "/components/textarea",
    command: "pnpm dlx @elloraui/cli add textarea",
  },
  {
    slug: "label",
    name: "Label",
    description:
      "The text that names a field — programmatically tied to its input.",
    category: "Forms",
    tier: "free",
    keywords: ["field", "form", "caption", "legend"],
    href: "/components/label",
    command: "pnpm dlx @elloraui/cli add label",
  },
  {
    slug: "radio",
    name: "Radio",
    description:
      "Pick one from a set — native radio semantics with custom styling.",
    category: "Forms",
    tier: "free",
    keywords: ["option", "choice", "one-of-many", "form"],
    href: "/components/radio",
    command: "pnpm dlx @elloraui/cli add radio",
  },
  {
    slug: "tabs",
    name: "Tabs",
    description:
      "Switch between grouped panels with full keyboard landmarks.",
    category: "Navigation",
    tier: "free",
    keywords: ["tab", "panel", "nav", "segment"],
    href: "/components/tabs",
    command: "pnpm dlx @elloraui/cli add tabs",
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    description:
      "Path-based navigation that shows where you are and how you got here.",
    category: "Navigation",
    tier: "free",
    keywords: ["trail", "path", "history", "hierarchy", "links"],
    href: "/components/breadcrumb",
    command: "pnpm dlx @elloraui/cli add breadcrumb",
  },
  {
    slug: "pagination",
    name: "Pagination",
    description:
      "Page traversal over large datasets with auto-ellipsis and edge buttons.",
    category: "Navigation",
    tier: "free",
    keywords: ["pages", "prev", "next", "browse", "ellipsis"],
    href: "/components/pagination",
    command: "pnpm dlx @elloraui/cli add pagination",
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown Menu",
    description:
      "A popover menu of actions — keyboard-first, with danger variants.",
    category: "Navigation",
    tier: "free",
    keywords: ["menu", "actions", "popover", "context", "items"],
    href: "/components/dropdown-menu",
    command: "pnpm dlx @elloraui/cli add dropdown-menu",
  },
  {
    slug: "menubar",
    name: "Menubar",
    description:
      "A horizontal bar of menus — full arrow-key navigation between menus.",
    category: "Navigation",
    tier: "free",
    keywords: ["menu", "toolbar", "navigation", "bar", "file-edit-view"],
    href: "/components/menubar",
    command: "pnpm dlx @elloraui/cli add menubar",
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    description:
      "In-context clarification on hover and keyboard focus.",
    category: "Overlays",
    tier: "free",
    keywords: ["hover", "hint", "tip", "aria"],
    href: "/components/tooltip",
    command: "pnpm dlx @elloraui/cli add tooltip",
  },
  {
    slug: "dialog",
    name: "Dialog",
    description:
      "A modal that traps focus, blocks scroll and supports dismissals.",
    category: "Overlays",
    tier: "free",
    keywords: ["modal", "alert", "popover", "focus"],
    href: "/components/dialog",
    command: "pnpm dlx @elloraui/cli add dialog",
  },
  {
    slug: "drawer",
    name: "Drawer",
    description:
      "A bottom sheet for quick actions — a modal without the full screen.",
    category: "Overlays",
    tier: "free",
    keywords: ["sheet", "bottom", "modal", "mobile", "actions"],
    href: "/components/drawer",
    command: "pnpm dlx @elloraui/cli add drawer",
  },
  {
    slug: "sheet",
    name: "Sheet",
    description:
      "A side panel that slides in from the left or right edge.",
    category: "Overlays",
    tier: "free",
    keywords: ["panel", "side", "sidebar", "slide", "modal"],
    href: "/components/sheet",
    command: "pnpm dlx @elloraui/cli add sheet",
  },
  {
    slug: "popover",
    name: "Popover",
    description:
      "A floating card anchored to a trigger — rich, dismissible content.",
    category: "Overlays",
    tier: "free",
    keywords: ["floating", "anchor", "dropdown", "card", "menu"],
    href: "/components/popover",
    command: "pnpm dlx @elloraui/cli add popover",
  },
  {
    slug: "hover-card",
    name: "Hover Card",
    description:
      "A rich preview that appears on hover and stays open while you interact.",
    category: "Overlays",
    tier: "free",
    keywords: ["preview", "hover", "card", "rich", "tooltip"],
    href: "/components/hover-card",
    command: "pnpm dlx @elloraui/cli add hover-card",
  },
  {
    slug: "progress",
    name: "Progress",
    description:
      "A lightweight linear progress indicator with an accessible label.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "bar", "percent", "status"],
    href: "/components/progress",
    command: "pnpm dlx @elloraui/cli add progress",
  },
{
    slug: "toast",
    name: "Toast",
    description:
      "Transient notifications with stacking, icons and auto dismissal.",
    category: "Feedback",
    tier: "free",
    keywords: ["notification", "snackbar", "alert", "toast"],
    href: "/components/toast",
    command: "pnpm dlx @elloraui/cli add toast",
  },
  {
    slug: "alert",
    name: "Alert",
    description:
      "Inline status banners — info, warning, danger and success in soft tones.",
    category: "Feedback",
    tier: "free",
    keywords: ["banner", "notice", "warning", "error", "success"],
    href: "/components/alert",
    command: "pnpm dlx @elloraui/cli add alert",
  },
  {
    slug: "spinner",
    name: "Spinner",
    description:
      "A tiny, self-contained loading indicator for inline busy states.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "loader", "busy", "progress"],
    href: "/components/spinner",
    command: "pnpm dlx @elloraui/cli add spinner",
  },
  {
    slug: "separator",
    name: "Separator",
    description:
      "A hairline rule that groups related content — horizontal or vertical.",
    category: "Layout",
    tier: "free",
    keywords: ["divider", "rule", "hr", "line"],
    href: "/components/separator",
    command: "pnpm dlx @elloraui/cli add separator",
  },
  {
    slug: "avatar",
    name: "Avatar",
    description:
      "User faces — images, initials and stacked groups with proper fallbacks.",
    category: "Data Display",
    tier: "free",
    keywords: ["profile", "user", "image", "initials", "face"],
    href: "/components/avatar",
    command: "pnpm dlx @elloraui/cli add avatar",
  },
  {
    slug: "card",
    name: "Card",
    description:
      "A surface group for a distinct unit of content. Compose Card, CardHeader, CardTitle, CardDescription, CardContent and CardFooter.",
    category: "Cards",
    tier: "free",
    keywords: ["surface", "container", "panel", "section"],
    href: "/components/card",
    command: "pnpm dlx @elloraui/cli add card",
  },
  {
    slug: "tilt-card",
    name: "Tilt Card",
    description:
      "A pointer-reactive 3D card with tilt, spotlight and glare layers.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["tilt", "3d", "pointer", "spotlight", "glare", "interactive"],
    href: "/components/tilt-card",
    command: "pnpm dlx @elloraui/cli add tilt-card",
  },
  {
    slug: "spotlight-card",
    name: "Spotlight Card",
    description:
      "A cursor-reactive card with a radial spotlight and illuminated border.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["spotlight", "cursor", "glow", "border", "interactive"],
    href: "/components/spotlight-card",
    command: "pnpm dlx @elloraui/cli add spotlight-card",
  },
  {
    slug: "image-card",
    name: "Image Card",
    description:
      "A card with an image frame, hover zoom and a flexible top or side layout.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["image", "media", "photo", "zoom", "aspect"],
    href: "/components/image-card",
    command: "pnpm dlx @elloraui/cli add image-card",
  },
  {
    slug: "feature-card",
    name: "Feature Card",
    description:
      "A typography-led feature card with an optional visual, action and supporting content.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["feature", "icon", "benefit", "capability"],
    href: "/components/feature-card",
    command: "pnpm dlx @elloraui/cli add feature-card",
  },
  {
    slug: "glass-card",
    name: "Glass Card",
    description:
      "A translucent, backdrop-blurred card, readable in both themes.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["glass", "blur", "translucent", "frosted"],
    href: "/components/glass-card",
    command: "pnpm dlx @elloraui/cli add glass-card",
  },
  {
    slug: "profile-card",
    name: "Profile Card",
    description:
      "A person card with avatar, name, designation, status and social links.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["profile", "avatar", "team", "directory", "portfolio"],
    href: "/components/profile-card",
    command: "pnpm dlx @elloraui/cli add profile-card",
  },
  {
    slug: "stats-card",
    name: "Stats Card",
    description:
      "A metric card with label, value, change/trend and an optional sparkline.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["stats", "metric", "value", "trend", "dashboard"],
    href: "/components/stats-card",
    command: "pnpm dlx @elloraui/cli add stats-card",
  },
  {
    slug: "product-card",
    name: "Product Card",
    description:
      "A product card with image, name, price, category, badge and action.",
    category: "Cards",
    tier: "free",
    addedIn: "0.2.0",
    keywords: ["product", "price", "commerce", "listing", "card"],
    href: "/components/product-card",
    command: "pnpm dlx @elloraui/cli add product-card",
  },
  {
    slug: "accordion",
    name: "Accordion",
    description:
      "Stacked expanding sections — smooth grid animation, single or multiple.",
    category: "Layout",
    tier: "free",
    keywords: ["expand", "collapse", "faq", "sections", "disclosure"],
    href: "/components/accordion",
    command: "pnpm dlx @elloraui/cli add accordion",
  },
  {
    slug: "collapsible",
    name: "Collapsible",
    description:
      "A lone expandable region for details, keyboards and read-more.",
    category: "Layout",
    tier: "free",
    keywords: ["expand", "collapse", "details", "disclosure", "read-more"],
    href: "/components/collapsible",
    command: "pnpm dlx @elloraui/cli add collapsible",
  },
  {
    slug: "scroll-area",
    name: "Scroll Area",
    description:
      "A scrollable region with slim, style-matched custom scrollbars.",
    category: "Layout",
    tier: "free",
    keywords: ["scroll", "viewport", "scrollbar", "overflow", "thumbs"],
    href: "/components/scroll-area",
    command: "pnpm dlx @elloraui/cli add scroll-area",
  },
  {
    slug: "table",
    name: "Table",
    description:
      "A clean, accessible table set — hover rows, compact density, easy overflow.",
    category: "Data Display",
    tier: "free",
    keywords: ["rows", "columns", "grid", "thead", "density"],
    href: "/components/table",
    command: "pnpm dlx @elloraui/cli add table",
  },
  {
    slug: "data-table",
    name: "Data Table",
    description:
      "A config-driven table with search, sorting, selection and pagination.",
    category: "Data Display",
    tier: "free",
    keywords: ["sort", "search", "select", "pagination", "rows"],
    href: "/components/data-table",
    command: "pnpm dlx @elloraui/cli add data-table",
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    description:
      "Low-fidelity placeholders that pace loading content gracefully.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "placeholder", "shimmer", "fallback"],
    href: "/components/skeleton",
    command: "pnpm dlx @elloraui/cli add skeleton",
  },
  {
    slug: "dot-field-background",
    name: "Dot Field Background",
    description:
      "An interactive dot grid with accent needles that swirl toward the pointer and settle back.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["dots", "canvas", "pointer", "background", "hero", "vortex"],
    href: "/components/dot-field-background",
    command: "pnpm dlx @elloraui/cli add dot-field-background",
  },
  {
    slug: "hero-dot-field",
    name: "Hero Dot Field",
    description:
      "A centered hero section with configurable copy over the interactive dot field background.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "dots", "pointer", "cta", "landing"],
    href: "/components/hero-dot-field",
    command: "pnpm dlx @elloraui/cli add hero-dot-field",
  },
  {
    slug: "dither-background",
    name: "Dither Background",
    description:
      "Animated ordered-dither waves in a raw WebGL canvas, with theme-aware blue palettes and pointer influence.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["dither", "webgl", "waves", "background", "hero", "bayer"],
    href: "/components/dither-background",
    command: "pnpm dlx @elloraui/cli add dither-background",
  },
  {
    slug: "hero-dither",
    name: "Hero Dither",
    description:
      "A centered hero with a highlighted headline word over a calm animated dither-wave background.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "dither", "blue", "cta", "landing"],
    href: "/components/hero-dither",
    command: "pnpm dlx @elloraui/cli add hero-dither",
  },
  {
    slug: "aurora-background",
    name: "Aurora Background",
    description:
      "Slow drifting aurora light with blurred blobs, fine grain and optional pointer parallax.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["aurora", "gradient", "blur", "background", "hero", "grain"],
    href: "/components/aurora-background",
    command: "pnpm dlx @elloraui/cli add aurora-background",
  },
  {
    slug: "hero-aurora",
    name: "Hero Aurora",
    description:
      "A centered hero with a highlighted headline over a calm animated aurora background.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "aurora", "light", "cta", "landing"],
    href: "/components/hero-aurora",
    command: "pnpm dlx @elloraui/cli add hero-aurora",
  },
  {
    slug: "grid-spotlight-background",
    name: "Grid Spotlight Background",
    description:
      "A crisp hairline grid with a smoothed pointer spotlight and a faint trailing glow.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["grid", "spotlight", "pointer", "background", "hero", "lines"],
    href: "/components/grid-spotlight-background",
    command: "pnpm dlx @elloraui/cli add grid-spotlight-background",
  },
  {
    slug: "hero-grid-spotlight",
    name: "Hero Grid Spotlight",
    description:
      "A centered hero with a highlighted headline over a pointer-lit grid background.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "grid", "spotlight", "cta", "landing"],
    href: "/components/hero-grid-spotlight",
    command: "pnpm dlx @elloraui/cli add hero-grid-spotlight",
  },
  {
    slug: "flow-field-background",
    name: "Flow Field Background",
    description:
      "Thousands of thin particles drifting along a curl-noise flow with fading trails and a subtle pointer vortex.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["flow", "particles", "curl", "noise", "background", "hero"],
    href: "/components/flow-field-background",
    command: "pnpm dlx @elloraui/cli add flow-field-background",
  },
  {
    slug: "hero-flow-field",
    name: "Hero Flow Field",
    description:
      "A centered hero with a highlighted headline over a dense curl-noise particle field.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "flow", "particles", "cta", "landing"],
    href: "/components/hero-flow-field",
    command: "pnpm dlx @elloraui/cli add hero-flow-field",
  },
  {
    slug: "halftone-background",
    name: "Halftone Background",
    description:
      "A rotated halftone dot lattice that breathes through layered waves and swells near the pointer.",
    category: "Hero backgrounds",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["halftone", "dots", "pattern", "background", "hero", "lattice"],
    href: "/components/halftone-background",
    command: "pnpm dlx @elloraui/cli add halftone-background",
  },
  {
    slug: "hero-halftone",
    name: "Hero Halftone",
    description:
      "A centered hero with a highlighted headline over a breathing halftone dot lattice.",
    category: "Hero sections",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hero", "section", "halftone", "dots", "cta", "landing"],
    href: "/components/hero-halftone",
    command: "pnpm dlx @elloraui/cli add hero-halftone",
  },
];

export function getComponents(): ComponentEntry[] {
  return components;
}

export function getComponentBySlug(
  slug: string
): ComponentEntry | undefined {
  return components.find((component) => component.slug === slug);
}

export function getComponentsByCategory(
  category: ComponentCategory
): ComponentEntry[] {
  return components.filter(
    (component) => component.category === category
  );
}