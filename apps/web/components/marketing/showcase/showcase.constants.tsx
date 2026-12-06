"use client";

import { useState, type ReactNode } from "react";

import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  IconButton,
  Input,
  Progress,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@elloraui/ui";

import {
  ArrowRight,
  Bell,
  Check,
  Mail,
  MoreHorizontal,
  Settings,
  Star,
} from "lucide-react";

export type ShowcaseCategory =
  | "Actions"
  | "Forms"
  | "Navigation"
  | "Feedback"
  | "Data Display"
  | "Layout";

export interface ShowcaseItem {
  id: string;
  title: string;
  category: ShowcaseCategory;
  href: string;
  render: () => ReactNode;
}

export const showcaseCategories: ShowcaseCategory[] = [
  "Actions",
  "Forms",
  "Navigation",
  "Feedback",
  "Data Display",
  "Layout",
];

function ButtonPreview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button size="sm">
        Get started
        <ArrowRight className="size-4" />
      </Button>
      <Button size="sm" variant="secondary">
        Preview
      </Button>
      <Button size="sm" variant="ghost">
        Docs
      </Button>
    </div>
  );
}

function IconButtonPreview() {
  return (
    <div className="flex items-center justify-center gap-2">
      <IconButton aria-label="Notifications" variant="soft">
        <Bell className="size-4" />
      </IconButton>
      <IconButton aria-label="Settings" variant="outline">
        <Settings className="size-4" />
      </IconButton>
      <IconButton aria-label="More actions">
        <MoreHorizontal className="size-4" />
      </IconButton>
    </div>
  );
}

function ButtonGroupPreview() {
  return (
    <ButtonGroup label="Billing period" attached>
      <Button size="sm" variant="outline">
        Monthly
      </Button>
      <Button size="sm" variant="soft">
        Yearly
      </Button>
    </ButtonGroup>
  );
}

function InputPreview() {
  return (
    <div className="w-full max-w-[250px] space-y-2">
      <label
        htmlFor="showcase-email"
        className="block text-sm font-medium text-foreground"
      >
        Email address
      </label>
      <Input
        id="showcase-email"
        size="sm"
        placeholder="you@company.com"
        leadingIcon={<Mail className="size-4" />}
      />
      <p className="text-xs text-faint">We will never share it.</p>
    </div>
  );
}

function SwitchPreview() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex w-full max-w-[260px] items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">Auto-save</p>
        <p className="text-xs text-muted">Persist changes instantly</p>
      </div>
      <Switch
        checked={enabled}
        onCheckedChange={setEnabled}
        size="sm"
        aria-label="Auto-save"
      />
    </div>
  );
}

function CheckboxPreview() {
  return (
    <div className="flex flex-col items-start gap-2.5">
      <Checkbox size="sm" defaultChecked>
        Design tokens
      </Checkbox>
      <Checkbox size="sm">Component library</Checkbox>
      <Checkbox size="sm" indeterminate>
        Documentation
      </Checkbox>
    </div>
  );
}

function TabsPreview() {
  return (
    <div className="w-full max-w-[280px]">
      <Tabs defaultValue="overview">
        <TabsList variant="pills" className="w-full">
          <TabsTrigger value="overview" className="flex-1 px-2 py-1.5">
            Overview
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex-1 px-2 py-1.5">
            Activity
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-3">
          <p className="text-xs leading-5 text-muted">
            Deployment health and uptime for the last 30 days.
          </p>
        </TabsContent>
        <TabsContent value="activity" className="pt-3">
          <p className="text-xs leading-5 text-muted">
            Every change, author and timestamp in one log.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BreadcrumbPreview() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function BadgePreview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="soft" dot>
        Production
      </Badge>
      <Badge variant="outline">Preview</Badge>
      <Badge variant="neutral">v0.1.0</Badge>
    </div>
  );
}

function AvatarPreview() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex -space-x-2">
        <Avatar aria-label="Ava Carter" fallback="AC" className="border-2 border-soft" />
        <Avatar aria-label="Ryan Okafor" fallback="RO" className="border-2 border-soft" />
        <Avatar aria-label="Mara Lee" fallback="ML" className="border-2 border-soft" />
        <Avatar
          aria-label="9 more people"
          fallback="+9"
          className="border-2 border-soft bg-foreground text-background"
        />
      </div>
      <span className="text-xs text-muted">12 people on this project</span>
    </div>
  );
}

function AlertPreview() {
  return (
    <div className="w-full max-w-[280px] space-y-2">
      <Alert variant="warning" size="sm" title="Plan limit">
        You are at 90% of your monthly quota.
      </Alert>
      <Alert
        variant="success"
        size="sm"
        title="Deployed"
        icon={<Check className="size-4" />}
      >
        Build is live on production.
      </Alert>
    </div>
  );
}

function ProgressPreview() {
  return (
    <div className="w-full max-w-[250px]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-muted">Deployment</span>
        <span className="font-mono text-faint">72%</span>
      </div>
      <Progress value={72} aria-label="Deployment progress" />
      <p className="mt-2.5 text-xs text-faint">12 of 14 steps complete</p>
    </div>
  );
}

function SeparatorPreview() {
  return (
    <div className="flex w-full max-w-[260px] items-center justify-between">
      <span className="text-sm text-faint">Design</span>
      <Separator orientation="vertical" className="h-8" />
      <span className="text-sm text-faint">Build</span>
      <Separator orientation="vertical" className="h-8" />
      <span className="text-sm text-faint">Ship</span>
    </div>
  );
}

function CardPreview() {
  return (
    <Card className="w-full max-w-[260px]" padding="sm">
      <CardHeader>
        <div>
          <CardTitle>Project velocity</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
        </div>
        <Star className="size-4 text-faint" aria-hidden="true" />
      </CardHeader>
      <CardBody>
        <span className="text-2xl font-medium tracking-tight text-foreground">
          128
        </span>
        <span className="ml-2 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
          +14%
        </span>
      </CardBody>
    </Card>
  );
}

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "button",
    title: "Button",
    category: "Actions",
    href: "/docs/components/button",
    render: () => <ButtonPreview />,
  },
  {
    id: "icon-button",
    title: "Icon Button",
    category: "Actions",
    href: "/docs/components/icon-button",
    render: () => <IconButtonPreview />,
  },
  {
    id: "button-group",
    title: "Button Group",
    category: "Actions",
    href: "/docs/components/button-group",
    render: () => <ButtonGroupPreview />,
  },
  {
    id: "input",
    title: "Input",
    category: "Forms",
    href: "/docs/components/input",
    render: () => <InputPreview />,
  },
  {
    id: "switch",
    title: "Switch",
    category: "Forms",
    href: "/docs/components/switch",
    render: () => <SwitchPreview />,
  },
  {
    id: "checkbox",
    title: "Checkbox",
    category: "Forms",
    href: "/docs/components/checkbox",
    render: () => <CheckboxPreview />,
  },
  {
    id: "tabs",
    title: "Tabs",
    category: "Navigation",
    href: "/docs/components/tabs",
    render: () => <TabsPreview />,
  },
  {
    id: "breadcrumb",
    title: "Breadcrumb",
    category: "Navigation",
    href: "/docs/components/breadcrumb",
    render: () => <BreadcrumbPreview />,
  },
  {
    id: "badge",
    title: "Badge",
    category: "Data Display",
    href: "/docs/components/badge",
    render: () => <BadgePreview />,
  },
  {
    id: "avatar",
    title: "Avatar",
    category: "Data Display",
    href: "/docs/components/avatar",
    render: () => <AvatarPreview />,
  },
  {
    id: "alert",
    title: "Alert",
    category: "Feedback",
    href: "/docs/components/alert",
    render: () => <AlertPreview />,
  },
  {
    id: "progress",
    title: "Progress",
    category: "Feedback",
    href: "/docs/components/progress",
    render: () => <ProgressPreview />,
  },
  {
    id: "separator",
    title: "Separator",
    category: "Layout",
    href: "/docs/components/separator",
    render: () => <SeparatorPreview />,
  },
  {
    id: "card",
    title: "Card",
    category: "Layout",
    href: "/docs/components/card",
    render: () => <CardPreview />,
  },
];
