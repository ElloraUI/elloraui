export type ComponentTier = "free" | "pro";

export type ComponentCategory =
  | "Buttons"
  | "Inputs"
  | "Feedback"
  | "Overlays"
  | "Layout"
  | "Data";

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
  /** Search weight, higher first. */
  keywords: string[];
  href: string;
  /** Import command shown on the catalog / component page. */
  command: string;
}

export const componentCategories: ComponentCategory[] = [
  "Buttons",
  "Inputs",
  "Feedback",
  "Overlays",
  "Layout",
  "Data",
];

export const components: ComponentEntry[] = [
  {
    slug: "button",
    name: "Button",
    description:
      "Press it. A flexible action primitive with variants, sizes and loading states.",
    category: "Buttons",
    tier: "free",
    keywords: ["action", "cta", "submit", "click", "variant"],
    href: "/docs/components/button",
    command: "npx ellora add button",
  },
  {
    slug: "icon-button",
    name: "Icon Button",
    description:
      "A square, single-action control for icons — close, more, search.",
    category: "Buttons",
    tier: "free",
    keywords: ["icon", "action", "close", "more", "search"],
    href: "/docs/components/icon-button",
    command: "npx ellora add icon-button",
  },
  {
    slug: "button-group",
    name: "Button Group",
    description:
      "Segmented actions — joined or spaced, horizontal or vertical.",
    category: "Buttons",
    tier: "free",
    keywords: ["group", "segment", "toolbar", "attached", "split"],
    href: "/docs/components/button-group",
    command: "npx ellora add button-group",
  },
  {
    slug: "badge",
    name: "Badge",
    description: "A compact label for statuses, counts and mini callouts.",
    category: "Buttons",
    tier: "free",
    keywords: ["label", "status", "pill", "chip", "count"],
    href: "/docs/components/badge",
    command: "npx ellora add badge",
  },
  {
    slug: "input",
    name: "Input",
    description:
      "A text field with labels, hints, errors and focus that is always visible.",
    category: "Inputs",
    tier: "free",
    keywords: ["field", "text", "form", "label", "password"],
    href: "/docs/components/input",
    command: "npx ellora add input",
  },
  {
    slug: "switch",
    name: "Switch",
    description:
      "A binary toggle. Screen-reader friendly with a smooth thumb motion.",
    category: "Inputs",
    tier: "free",
    keywords: ["toggle", "boolean", "checkbox", "on", "off"],
    href: "/docs/components/switch",
    command: "npx ellora add switch",
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    description:
      "A selectable control with indeterminate support and checked icons.",
    category: "Inputs",
    tier: "free",
    keywords: ["check", "toggle", "form", "multi"],
    href: "/docs/components/checkbox",
    command: "npx ellora add checkbox",
  },
  {
    slug: "select",
    name: "Select",
    description:
      "A styled native select — keyboard-friendly in every context.",
    category: "Inputs",
    tier: "free",
    keywords: ["dropdown", "option", "form", "menu"],
    href: "/docs/components/select",
    command: "npx ellora add select",
  },
  {
    slug: "textarea",
    name: "Textarea",
    description:
      "Multi-line text input with a consistent hit-area scale.",
    category: "Inputs",
    tier: "free",
    keywords: ["multiline", "paragraph", "message", "form", "notes"],
    href: "/docs/components/textarea",
    command: "npx ellora add textarea",
  },
  {
    slug: "label",
    name: "Label",
    description:
      "The text that names a field — programmatically tied to its input.",
    category: "Inputs",
    tier: "free",
    keywords: ["field", "form", "caption", "legend"],
    href: "/docs/components/label",
    command: "npx ellora add label",
  },
  {
    slug: "radio",
    name: "Radio",
    description:
      "Pick one from a set — native radio semantics with custom styling.",
    category: "Inputs",
    tier: "free",
    keywords: ["option", "choice", "one-of-many", "form"],
    href: "/docs/components/radio",
    command: "npx ellora add radio",
  },
  {
    slug: "tabs",
    name: "Tabs",
    description:
      "Switch between grouped panels with full keyboard landmarks.",
    category: "Overlays",
    tier: "free",
    keywords: ["tab", "panel", "nav", "segment"],
    href: "/docs/components/tabs",
    command: "npx ellora add tabs",
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    description:
      "In-context clarification on hover and keyboard focus.",
    category: "Overlays",
    tier: "free",
    keywords: ["hover", "hint", "tip", "aria"],
    href: "/docs/components/tooltip",
    command: "npx ellora add tooltip",
  },
  {
    slug: "dialog",
    name: "Dialog",
    description:
      "A modal that traps focus, blocks scroll and supports dismissals.",
    category: "Overlays",
    tier: "free",
    keywords: ["modal", "alert", "popover", "focus"],
    href: "/docs/components/dialog",
    command: "npx ellora add dialog",
  },
  {
    slug: "progress",
    name: "Progress",
    description:
      "A lightweight linear progress indicator with an accessible label.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "bar", "percent", "status"],
    href: "/docs/components/progress",
    command: "npx ellora add progress",
  },
{
    slug: "toast",
    name: "Toast",
    description:
      "Transient notifications with stacking, icons and auto dismissal.",
    category: "Feedback",
    tier: "free",
    keywords: ["notification", "snackbar", "alert", "toast"],
    href: "/docs/components/toast",
    command: "npx ellora add toast",
  },
  {
    slug: "alert",
    name: "Alert",
    description:
      "Inline status banners — info, warning, danger and success in soft tones.",
    category: "Feedback",
    tier: "free",
    keywords: ["banner", "notice", "warning", "error", "success"],
    href: "/docs/components/alert",
    command: "npx ellora add alert",
  },
  {
    slug: "spinner",
    name: "Spinner",
    description:
      "A tiny, self-contained loading indicator for inline busy states.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "loader", "busy", "progress"],
    href: "/docs/components/spinner",
    command: "npx ellora add spinner",
  },
  {
    slug: "separator",
    name: "Separator",
    description:
      "A hairline rule that groups related content — horizontal or vertical.",
    category: "Layout",
    tier: "free",
    keywords: ["divider", "rule", "hr", "line"],
    href: "/docs/components/separator",
    command: "npx ellora add separator",
  },
  {
    slug: "avatar",
    name: "Avatar",
    description:
      "User faces — images, initials and stacked groups with proper fallbacks.",
    category: "Data",
    tier: "free",
    keywords: ["profile", "user", "image", "initials", "face"],
    href: "/docs/components/avatar",
    command: "npx ellora add avatar",
  },
  {
    slug: "card",
    name: "Card",
    description:
      "A surface group for a distinct unit of content.",
    category: "Layout",
    tier: "free",
    keywords: ["surface", "container", "panel", "section"],
    href: "/docs/components/card",
    command: "npx ellora add card",
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    description:
      "Low-fidelity placeholders that pace loading content gracefully.",
    category: "Feedback",
    tier: "free",
    keywords: ["loading", "placeholder", "shimmer", "fallback"],
    href: "/docs/components/skeleton",
    command: "npx ellora add skeleton",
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