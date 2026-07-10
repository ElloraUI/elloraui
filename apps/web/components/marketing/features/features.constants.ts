import type { FeatureCategory } from "./features.types";

import {
  BellRing,
  ChartColumn,
  FormInput,
  LayoutGrid,
  MousePointer,
  Navigation,
  PanelsTopLeft,
  Table,
} from "lucide-react";

export const featureCategories: FeatureCategory[] = [
  {
    title: "Buttons",
    description: "Beautiful buttons, badges and interactive controls.",
    count: "18+",
    icon: MousePointer,
  },
  {
    title: "Forms",
    description: "Inputs, checkboxes, selects and validation patterns.",
    count: "14+",
    icon: FormInput,
  },
  {
    title: "Navigation",
    description: "Navbars, breadcrumbs, sidebars and menus.",
    count: "12+",
    icon: Navigation,
  },
  {
    title: "Data Display",
    description: "Tables, cards, avatars and rich data layouts.",
    count: "22+",
    icon: Table,
  },
  {
    title: "Feedback",
    description: "Dialogs, alerts, drawers, modals and toasts.",
    count: "10+",
    icon: BellRing,
  },
  {
    title: "Charts",
    description: "Modern charts and visualizations for dashboards.",
    count: "8+",
    icon: ChartColumn,
  },
  {
    title: "Layouts",
    description: "Responsive dashboard and page layout primitives.",
    count: "16+",
    icon: LayoutGrid,
  },
  {
    title: "Templates",
    description: "Production-ready application templates.",
    count: "Coming Soon",
    icon: PanelsTopLeft,
  },
];