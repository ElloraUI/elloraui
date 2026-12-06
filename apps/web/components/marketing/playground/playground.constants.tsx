"use client";

import * as React from "react";

import {
  Badge,
  Button,
  Input,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type BadgeProps,
  type ButtonProps,
  type InputProps,
  type SwitchProps,
} from "@elloraui/ui";

import { Mail } from "lucide-react";

export type PlaygroundId = "button" | "input" | "switch" | "badge" | "tabs";

export interface ControlOption {
  label: string;
  value: string;
}

export interface PlaygroundState {
  variant: string;
  size: string;
}

export interface PlaygroundEntry {
  id: PlaygroundId;
  name: string;
  description: string;
  filename: string;
  docsHref: string;
  variants: ControlOption[];
  sizes: ControlOption[];
  defaultVariant: string;
  defaultSize: string;
  render: (state: PlaygroundState) => React.ReactNode;
  code: (state: PlaygroundState) => string;
}

function SwitchPreview({
  variant,
  size,
}: {
  variant: string;
  size: string;
}) {
  const [checked, setChecked] = React.useState(true);

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">Product updates</p>
        <p className="mt-0.5 text-xs leading-5 text-muted">
          A short note when something ships.
        </p>
      </div>

      <Switch
        checked={checked}
        onCheckedChange={setChecked}
        size={size as SwitchProps["size"]}
        disabled={variant === "disabled"}
        aria-label="Product updates"
      />
    </div>
  );
}

function InputPreview({
  variant,
  size,
}: {
  variant: string;
  size: string;
}) {
  const [value, setValue] = React.useState("");

  return (
    <div className="w-full max-w-xs space-y-2">
      <label
        htmlFor="playground-email"
        className="block text-sm font-medium text-foreground"
      >
        Work email
      </label>

      <Input
        id="playground-email"
        type="email"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="you@company.com"
        size={size as InputProps["size"]}
        invalid={variant === "invalid"}
        leadingIcon={<Mail className="size-4" />}
        aria-describedby="playground-email-hint"
      />

      <p
        id="playground-email-hint"
        className={
          variant === "invalid"
            ? "text-xs text-danger"
            : "text-xs text-faint"
        }
      >
        {variant === "invalid"
          ? "Enter a valid work email address."
          : "We only use this for account notices."}
      </p>
    </div>
  );
}

function BadgePreview({
  variant,
  size,
  dot,
}: {
  variant: string;
  size: string;
  dot: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Badge
        variant={variant as BadgeProps["variant"]}
        size={size as BadgeProps["size"]}
        dot={dot}
      >
        Production
      </Badge>
      <Badge
        variant={variant as BadgeProps["variant"]}
        size={size as BadgeProps["size"]}
      >
        Preview
      </Badge>
      <Badge
        variant={variant as BadgeProps["variant"]}
        size={size as BadgeProps["size"]}
      >
        v0.1.0
      </Badge>
    </div>
  );
}

function TabsPreview({ variant }: { variant: string }) {
  const [value, setValue] = React.useState("overview");

  return (
    <div className="w-full max-w-sm">
      <Tabs value={value} onValueChange={setValue}>
        <TabsList
          variant={variant === "pills" ? "pills" : "tabs"}
          className={variant === "pills" ? "w-full" : "w-full"}
        >
          <TabsTrigger value="overview" className="flex-1 px-3 py-2">
            Overview
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex-1 px-3 py-2">
            Activity
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex-1 px-3 py-2">
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="pt-4">
          <p className="text-sm leading-6 text-muted">
            Deployment health, uptime and the last release — all in one view.
          </p>
        </TabsContent>
        <TabsContent value="activity" className="pt-4">
          <p className="text-sm leading-6 text-muted">
            Every change is logged with an author, a timestamp and a diff.
          </p>
        </TabsContent>
        <TabsContent value="settings" className="pt-4">
          <p className="text-sm leading-6 text-muted">
            Configure notifications, domains and access for this project.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const buttonVariants: ControlOption[] = [
  { label: "Primary", value: "primary" },
  { label: "Secondary", value: "secondary" },
  { label: "Soft", value: "soft" },
  { label: "Outline", value: "outline" },
  { label: "Ghost", value: "ghost" },
];

const buttonSizes: ControlOption[] = [
  { label: "sm", value: "sm" },
  { label: "md", value: "md" },
  { label: "lg", value: "lg" },
];

const inputVariants: ControlOption[] = [
  { label: "Default", value: "default" },
  { label: "Invalid", value: "invalid" },
];

const inputSizes: ControlOption[] = [
  { label: "sm", value: "sm" },
  { label: "md", value: "md" },
  { label: "lg", value: "lg" },
];

const switchVariants: ControlOption[] = [
  { label: "Default", value: "default" },
  { label: "Disabled", value: "disabled" },
];

const switchSizes: ControlOption[] = [
  { label: "sm", value: "sm" },
  { label: "md", value: "md" },
  { label: "lg", value: "lg" },
];

const badgeVariants: ControlOption[] = [
  { label: "Neutral", value: "neutral" },
  { label: "Soft", value: "soft" },
  { label: "Outline", value: "outline" },
  { label: "Solid", value: "solid" },
];

const badgeSizes: ControlOption[] = [
  { label: "sm", value: "sm" },
  { label: "md", value: "md" },
  { label: "lg", value: "lg" },
];

const tabsVariants: ControlOption[] = [
  { label: "Underline", value: "tabs" },
  { label: "Pills", value: "pills" },
];

export const playgroundEntries: PlaygroundEntry[] = [
  {
    id: "button",
    name: "Button",
    description:
      "Variants step down in emphasis so every screen has one clear primary action.",
    filename: "components/ui/button.tsx",
    docsHref: "/docs/components/button",
    variants: buttonVariants,
    sizes: buttonSizes,
    defaultVariant: "primary",
    defaultSize: "md",
    render: ({ variant, size }) => (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant={variant as ButtonProps["variant"]}
          size={size as ButtonProps["size"]}
        >
          Deploy project
        </Button>
        <Button
          variant="outline"
          size={size as ButtonProps["size"]}
        >
          Preview
        </Button>
      </div>
    ),
    code: ({ variant, size }) =>
      `import { Button } from "@elloraui/ui";

export function Actions() {
  return (
    <div className="flex items-center gap-3">
      <Button variant="${variant}" size="${size}">
        Deploy project
      </Button>
      <Button variant="outline" size="${size}">
        Preview
      </Button>
    </div>
  );
}`,
  },
  {
    id: "input",
    name: "Input",
    description:
      "A text field with consistent hit areas, visible focus and a clear invalid state.",
    filename: "components/ui/input.tsx",
    docsHref: "/docs/components/input",
    variants: inputVariants,
    sizes: inputSizes,
    defaultVariant: "default",
    defaultSize: "md",
    render: ({ variant, size }) => (
      <InputPreview variant={variant} size={size} />
    ),
    code: ({ variant, size }) =>
      `import { Input } from "@elloraui/ui";

export function WorkEmail() {
  return (
    <Input
      type="email"
      placeholder="you@company.com"${
        variant === "invalid" ? "\n      invalid" : ""
      }
      size="${size}"
      aria-label="Work email"
    />
  );
}`,
  },
  {
    id: "switch",
    name: "Switch",
    description:
      "A binary toggle with role=\"switch\", full keyboard support and a controlled or uncontrolled API.",
    filename: "components/ui/switch.tsx",
    docsHref: "/docs/components/switch",
    variants: switchVariants,
    sizes: switchSizes,
    defaultVariant: "default",
    defaultSize: "md",
    render: ({ variant, size }) => (
      <SwitchPreview variant={variant} size={size} />
    ),
    code: ({ variant, size }) =>
      `import { useState } from "react";
import { Switch } from "@elloraui/ui";

export function Notifications() {
  const [enabled, setEnabled] = useState(true);

  return (
    <Switch
      checked={enabled}
      onCheckedChange={setEnabled}
      size="${size}"${
        variant === "disabled" ? "\n      disabled" : ""
      }
      aria-label="Product updates"
    />
  );
}`,
  },
  {
    id: "badge",
    name: "Badge",
    description:
      "A compact status label. Monochrome by default, with a solid variant for the one tag that matters.",
    filename: "components/ui/badge.tsx",
    docsHref: "/docs/components/badge",
    variants: badgeVariants,
    sizes: badgeSizes,
    defaultVariant: "neutral",
    defaultSize: "md",
    render: ({ variant, size }) => (
      <BadgePreview
        variant={variant}
        size={size}
        dot={variant === "solid" || variant === "soft"}
      />
    ),
    code: ({ variant, size }) =>
      `import { Badge } from "@elloraui/ui";

export function Status() {
  return (
    <Badge variant="${variant}" size="${size}"${
      variant === "solid" || variant === "soft" ? " dot" : ""
    }>
      Production
    </Badge>
  );
}`,
  },
  {
    id: "tabs",
    name: "Tabs",
    description:
      "Switch between related panels with arrow-key navigation and correctly wired ARIA landmarks.",
    filename: "components/ui/tabs.tsx",
    docsHref: "/docs/components/tabs",
    variants: tabsVariants,
    sizes: [],
    defaultVariant: "tabs",
    defaultSize: "md",
    render: ({ variant }) => <TabsPreview variant={variant} />,
    code: ({ variant }) =>
      `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@elloraui/ui";

export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList variant="${variant}">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        Deployment health, uptime and the last release.
      </TabsContent>
    </Tabs>
  );
}`,
  },
];

export function getPlaygroundEntry(id: PlaygroundId): PlaygroundEntry {
  return (
    playgroundEntries.find((entry) => entry.id === id) ?? playgroundEntries[0]
  );
}
