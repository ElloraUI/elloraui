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
  | "3D"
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
  "3D",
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
      "A binary toggle with press squash, travel stretch and a lightly sprung thumb. Screen-reader friendly.",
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
  {
    slug: "floating-navbar",
    name: "Floating Navbar",
    description:
      "A centered floating pill navbar with a sliding active indicator, scroll-aware hiding and a compact mobile menu.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["navbar", "floating", "header", "scroll", "navigation"],
    href: "/components/floating-navbar",
    command: "pnpm dlx @elloraui/cli add floating-navbar",
  },
  {
    slug: "notch-navbar",
    name: "Notch Navbar",
    description:
      "An edge-attached navbar with a true curved central notch that opens into quick links and status.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["notch", "navbar", "curved", "header", "navigation"],
    href: "/components/notch-navbar",
    command: "pnpm dlx @elloraui/cli add notch-navbar",
  },
  {
    slug: "dynamic-island-nav",
    name: "Dynamic Island Nav",
    description:
      "A compact pill navigation that morphs between section title, full links and a transient notification with progress ring.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["dynamic island", "pill", "morph", "status", "navigation"],
    href: "/components/dynamic-island-nav",
    command: "pnpm dlx @elloraui/cli add dynamic-island-nav",
  },
  {
    slug: "sliding-tabs",
    name: "Sliding Tabs",
    description:
      "A tablist with one shared indicator that follows hover, scrubs with drag, stretches with velocity and snaps to a tab.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["tabs", "indicator", "underline", "pill", "navigation"],
    href: "/components/sliding-tabs",
    command: "pnpm dlx @elloraui/cli add sliding-tabs",
  },
  {
    slug: "dock",
    name: "Dock",
    description:
      "A macOS-style dock that magnifies icons by pointer proximity on a smoothed rAF loop with tooltips and active dots.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["dock", "magnify", "icons", "toolbar", "navigation"],
    href: "/components/dock",
    command: "pnpm dlx @elloraui/cli add dock",
  },
  {
    slug: "bottom-tab-bar",
    name: "Bottom Tab Bar",
    description:
      "A mobile bottom navigation bar with a gliding pill, grid-column label expansion, badges and safe-area support.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["mobile", "tab bar", "bottom", "safe area", "navigation"],
    href: "/components/bottom-tab-bar",
    command: "pnpm dlx @elloraui/cli add bottom-tab-bar",
  },
  {
    slug: "expanding-sidebar-rail",
    name: "Expanding Sidebar Rail",
    description:
      "An icon rail that expands on hover, focus or toggle to show labels and nested groups with tooltips when collapsed.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["sidebar", "rail", "expand", "nested", "navigation"],
    href: "/components/expanding-sidebar-rail",
    command: "pnpm dlx @elloraui/cli add expanding-sidebar-rail",
  },
  {
    slug: "fullscreen-menu",
    name: "Fullscreen Menu",
    description:
      "A full-page menu revealed with a clip-path circle, staggered large links, focus trap and scroll lock.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["menu", "fullscreen", "clip path", "overlay", "navigation"],
    href: "/components/fullscreen-menu",
    command: "pnpm dlx @elloraui/cli add fullscreen-menu",
  },
  {
    slug: "toc-scroll-spy",
    name: "Toc Scroll Spy",
    description:
      "An On this page outline with IntersectionObserver scroll-spy, moving indicator and reading progress fill.",
    category: "Navigation",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["toc", "scroll spy", "headings", "progress", "navigation"],
    href: "/components/toc-scroll-spy",
    command: "pnpm dlx @elloraui/cli add toc-scroll-spy",
  },
  {
    slug: "magnetic-button",
    name: "Magnetic Button",
    description:
      "A Button that leans toward the pointer within a radius, springs back with overshoot and disables itself on touch or reduced motion.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["magnetic", "pointer", "button", "spring", "actions"],
    href: "/components/magnetic-button",
    command: "pnpm dlx @elloraui/cli add magnetic-button",
  },
  {
    slug: "shimmer-border-button",
    name: "Shimmer Border Button",
    description:
      "A hairline button with a conic-gradient border sweep driven by a registered angle property and graceful fallback.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["shimmer", "border", "conic", "button", "actions"],
    href: "/components/shimmer-border-button",
    command: "pnpm dlx @elloraui/cli add shimmer-border-button",
  },
  {
    slug: "hold-to-confirm-button",
    name: "Hold to Confirm Button",
    description:
      "Press and hold on pointer or keyboard to confirm a destructive action, with progressbar semantics, stable width and fast reverse.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["hold", "confirm", "destructive", "progress", "actions"],
    href: "/components/hold-to-confirm-button",
    command: "pnpm dlx @elloraui/cli add hold-to-confirm-button",
  },
  {
    slug: "slide-to-confirm",
    name: "Slide to Confirm",
    description:
      "A draggable confirmation slider with end resistance, spring snap-back, label fade and a keyboard alternative.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["slider", "confirm", "drag", "spring", "actions"],
    href: "/components/slide-to-confirm",
    command: "pnpm dlx @elloraui/cli add slide-to-confirm",
  },
  {
    slug: "async-button",
    name: "Async Button",
    description:
      "A promise-aware button moving through idle, loading, success and error with cross-faded content and eased width.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["async", "loading", "promise", "state machine", "actions"],
    href: "/components/async-button",
    command: "pnpm dlx @elloraui/cli add async-button",
  },
  {
    slug: "copy-button",
    name: "Copy Button",
    description:
      "A copy control with a stroke-drawn check, label cross-fade, tooltip, insecure-context fallback and inline-code variant.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["copy", "clipboard", "check", "tooltip", "actions"],
    href: "/components/copy-button",
    command: "pnpm dlx @elloraui/cli add copy-button",
  },
  {
    slug: "split-button",
    name: "Split Button",
    description:
      "A primary action paired with a chevron menu, shared hairline divider, combined focus ring and origin-aware menu reveal.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["split", "menu", "button", "dropdown", "actions"],
    href: "/components/split-button",
    command: "pnpm dlx @elloraui/cli add split-button",
  },
  {
    slug: "speed-dial-fab",
    name: "Speed Dial Fab",
    description:
      "A floating action button that fans actions out with staggered motion, rotating plus to close and restoring focus on Escape.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["fab", "speed dial", "float", "menu", "actions"],
    href: "/components/speed-dial-fab",
    command: "pnpm dlx @elloraui/cli add speed-dial-fab",
  },
  {
    slug: "reaction-button",
    name: "Reaction Button",
    description:
      "A reaction toggle with rolling odometer digits, an icon pop and a self-cleaning radial particle burst on activation.",
    category: "Actions",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["reaction", "like", "count", "particles", "actions"],
    href: "/components/reaction-button",
    command: "pnpm dlx @elloraui/cli add reaction-button",
  },
  {
    slug: "globe",
    name: "Globe",
    description:
      "A textured, interactive Earth with day and night lighting, clouds, atmosphere limb light, drag inertia, markers and arcs.",
    category: "3D",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["earth", "webgl", "three", "map", "markers", "arcs", "3d"],
    href: "/components/globe",
    command: "pnpm dlx @elloraui/cli add globe",
  },
  {
    slug: "marquee-3d",
    name: "3D Marquee",
    description:
      "A tilted perspective wall of cards that scrolls in alternating columns, with edge fades and a calm default card.",
    category: "3D",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["marquee", "scroll", "columns", "wall", "perspective", "tilt", "3d"],
    href: "/components/marquee-3d",
    command: "pnpm dlx @elloraui/cli add marquee-3d",
  },
  {
    slug: "tilt-card-3d",
    name: "Tilt Card 3D",
    description:
      "A spring-damped 3D card with layered depth, a soft pointer-following glare and touch drag support.",
    category: "3D",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["tilt", "card", "depth", "layers", "glare", "spring", "pointer", "3d"],
    href: "/components/tilt-card-3d",
    command: "pnpm dlx @elloraui/cli add tilt-card-3d",
  },
  {
    slug: "ring-carousel",
    name: "3D Ring Carousel",
    description:
      "A horizontal 3D ring of slides with spring inertia, drag and swipe gestures, keyboard controls and autoplay.",
    category: "3D",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["carousel", "slider", "ring", "cylinder", "slides", "swipe", "drag", "3d"],
    href: "/components/ring-carousel",
    command: "pnpm dlx @elloraui/cli add ring-carousel",
  },
  {
    slug: "exploded-layers",
    name: "Exploded Layers",
    description:
      "An isometric stack of interface layers that fans apart on hover, focus or tap, with limited orbit dragging and a direct layer rail.",
    category: "3D",
    tier: "free",
    addedIn: "0.3.0",
    keywords: ["layers", "stack", "exploded", "isometric", "depth", "orbit", "3d"],
    href: "/components/exploded-layers",
    command: "pnpm dlx @elloraui/cli add exploded-layers",
  },
  {
    slug: "button-to-progress",
    name: "Button to Progress",
    description:
      "A button that becomes its own determinate progress bar, with a stable width, percentage readout and Escape cancel.",
    category: "Actions",
    tier: "free",
    keywords: ["button", "progress", "loading", "export", "cancel", "actions"],
    href: "/components/button-to-progress",
    command: "pnpm dlx @elloraui/cli add button-to-progress",
    addedIn: "Unreleased",
  },
  {
    slug: "liquid-heart",
    name: "Liquid Heart",
    description:
      "A like toggle whose heart fills with a slow two-part liquid wave on a spring, then drains when unliked.",
    category: "Actions",
    tier: "free",
    keywords: ["heart", "like", "favorite", "toggle", "liquid", "actions"],
    href: "/components/liquid-heart",
    command: "pnpm dlx @elloraui/cli add liquid-heart",
    addedIn: "Unreleased",
  },
  {
    slug: "origin-aware-menu",
    name: "Origin-Aware Menu",
    description:
      "A dropdown menu that scales out of the exact trigger point, flips to stay in view and returns focus when dismissed.",
    category: "Navigation",
    tier: "free",
    keywords: ["menu", "dropdown", "popover", "origin", "actions", "navigation"],
    href: "/components/origin-aware-menu",
    command: "pnpm dlx @elloraui/cli add origin-aware-menu",
    addedIn: "Unreleased",
  },
  {
    slug: "search-expand",
    name: "Search Expand",
    description:
      "A compact search field that unrolls its full width with clip-path on focus, with hotkey, clear and Escape collapse.",
    category: "Navigation",
    tier: "free",
    keywords: ["search", "input", "expand", "hotkey", "filter", "navigation"],
    href: "/components/search-expand",
    command: "pnpm dlx @elloraui/cli add search-expand",
    addedIn: "Unreleased",
  },
  {
    slug: "velocity-tilt",
    name: "Velocity Tilt",
    description:
      "A card that leans with smoothed pointer velocity and springs upright when the pointer stops or leaves.",
    category: "Cards",
    tier: "free",
    keywords: ["tilt", "velocity", "pointer", "card", "spring", "3d"],
    href: "/components/velocity-tilt",
    command: "pnpm dlx @elloraui/cli add velocity-tilt",
    addedIn: "Unreleased",
  },
  {
    slug: "skeleton-handoff",
    name: "Skeleton Handoff",
    description:
      "Cross-fades a skeleton into real content inside one stable grid cell, with inert loading state and polite announcements.",
    category: "Feedback",
    tier: "free",
    keywords: ["skeleton", "loading", "placeholder", "handoff", "transition", "feedback"],
    href: "/components/skeleton-handoff",
    command: "pnpm dlx @elloraui/cli add skeleton-handoff",
    addedIn: "Unreleased",
  },
  {
    slug: "morphing-dialog",
    name: "Morphing Dialog",
    description:
      "A trigger card that expands into a modal through shared layout animation, with inner title, meta and hero parts travelling along.",
    category: "Overlays",
    tier: "free",
    keywords: ["dialog", "modal", "morph", "layout", "shared element", "focus", "overlays"],
    href: "/components/morphing-dialog",
    command: "pnpm dlx @elloraui/cli add morphing-dialog",
    addedIn: "Unreleased",
  },
  {
    slug: "text-morph",
    name: "Text Morph",
    description:
      "Animates text changes with in-house grapheme diffing so surviving characters glide to their new positions while additions and removals fade in place.",
    category: "Data Display",
    tier: "free",
    keywords: ["text", "morph", "letters", "grapheme", "diff", "layout", "data display"],
    href: "/components/text-morph",
    command: "pnpm dlx @elloraui/cli add text-morph",
    addedIn: "Unreleased",
  },
  {
    slug: "morphing-panel",
    name: "Morphing Panel",
    description:
      "One measured container that morphs width and height between multi-step views, sliding direction-aware content and moving focus to the incoming heading.",
    category: "Layout",
    tier: "free",
    keywords: ["panel", "morph", "resize", "step", "wizard", "layout", "focus"],
    href: "/components/morphing-panel",
    command: "pnpm dlx @elloraui/cli add morphing-panel",
    addedIn: "Unreleased",
  },
  {
    slug: "toast-stack",
    name: "Toast Stack",
    description:
      "An imperative toast API with a mounted notification region, stacked fan/collapse motion, swipe dismissal, pause-safe timers and promise morphing.",
    category: "Feedback",
    tier: "free",
    keywords: ["toast", "notification", "stack", "promise", "swipe", "feedback", "queue"],
    href: "/components/toast-stack",
    command: "pnpm dlx @elloraui/cli add toast-stack",
    addedIn: "Unreleased",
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