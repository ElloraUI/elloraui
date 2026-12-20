"use client";

import * as React from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AuroraBackground,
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
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DataTable,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DitherBackground,
  DotFieldBackground,
  FlowFieldBackground,
  GridSpotlightBackground,
  HalftoneBackground,
  type DataTableColumn,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  HeroAurora,
  HeroDither,
  HeroDotField,
  HeroFlowField,
  HeroGridSpotlight,
  HeroHalftone,
  HoverCard,
  IconButton,
  Input,
  Label,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Radio,
  ScrollArea,
  Select,
  Separator,
  Sheet,
  SheetContent,
  SheetTrigger,
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Textarea,
  Tooltip,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
} from "@elloraui/ui";

import {
  Bell,
  Check,
  Mail,
  MoreHorizontal,
  Search,
  Settings,
  Sun,
} from "lucide-react";

import {
  FeatureCardPreview,
  GlassCardPreview,
  ImageCardPreview,
  ProductCardPreview,
  ProfileCardPreview,
  SpotlightCardPreview,
  StatsCardPreview,
  TiltCardPreview,
} from "./card-previews";
import { partThreePreviews } from "./part-three-previews";
import { threeDPreviews } from "./three-d-previews";

function Center({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2.5 px-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function CatalogPreview({ slug }: { slug: string }) {
  const preview = previews[slug] ?? (() => null);
  return (
    <div className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden rounded-t-2xl">
      {preview()}
    </div>
  );
}

const previews: Record<string, () => React.ReactElement> = {
  ...partThreePreviews,
  ...threeDPreviews,
  /* --- Buttons ---------------------------------------------------------- */
  button: () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" effect="liquid">
          Get started
        </Button>
        <Button variant="soft" size="sm">
          Learn more
        </Button>
        <Button variant="ghost" size="sm">
          Docs
        </Button>
      </div>
    </Center>
  ),
  "icon-button": () => (
    <Center className="flex-row gap-2">
      <IconButton aria-label="Notifications">
        <Bell className="size-4" />
      </IconButton>
      <IconButton aria-label="Settings" variant="soft">
        <Settings className="size-4" />
      </IconButton>
      <IconButton aria-label="More" variant="outline">
        <MoreHorizontal className="size-4" />
      </IconButton>
    </Center>
  ),
  "button-group": () => (
    <Center>
      <ButtonGroup>
        <Button size="sm" variant="soft">
          Days
        </Button>
        <Button size="sm">Weeks</Button>
        <Button size="sm" variant="ghost">
          Months
        </Button>
      </ButtonGroup>
    </Center>
  ),
  badge: () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge>Free</Badge>
        <Badge variant="soft">Pro</Badge>
        <Badge variant="outline">New</Badge>
        <Badge variant="solid" dot>
          Live
        </Badge>
      </div>
    </Center>
  ),

  /* --- Inputs ----------------------------------------------------------- */
  input: () => (
    <Center>
      <div className="w-full max-w-[240px]">
        <Input
          size="sm"
          placeholder="you@company.com"
          aria-label="Email"
          leadingIcon={<Mail className="size-4" />}
        />
      </div>
    </Center>
  ),
  textarea: () => (
    <Center>
      <div className="w-full max-w-[240px]">
        <Textarea placeholder="Add a note…" aria-label="Note" rows={2} />
      </div>
    </Center>
  ),
  select: () => (
    <Center>
      <div className="w-full max-w-[240px]">
        <Select size="sm" defaultValue="weekly" aria-label="Plan">
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
          <option value="yearly">Yearly</option>
        </Select>
      </div>
    </Center>
  ),
  checkbox: () => (
    <Center>
      <div className="flex flex-col items-start gap-1.5">
        <Checkbox size="sm" checked onChange={() => {}}>
          Design tokens
        </Checkbox>
        <Checkbox size="sm">Component library</Checkbox>
        <Checkbox size="sm" indeterminate>
          Documentation
        </Checkbox>
      </div>
    </Center>
  ),
  radio: () => (
    <Center>
      <div className="flex flex-col items-start gap-1.5">
        <Radio name="demo-radio" checked onChange={() => {}} />
        <span className="-mt-1.5 ml-2 text-sm text-foreground">Pixel</span>
        <Radio name="demo-radio" />
        <span className="ml-2 text-sm text-foreground">Verified</span>
      </div>
    </Center>
  ),
  switch: () => (
    <Center className="gap-3">
      <div className="flex items-center gap-2.5">
        <Switch size="sm" aria-label="Dark mode" />
        <span className="text-sm text-foreground">Dark mode</span>
      </div>
      <div className="flex items-center gap-2.5">
        <Switch size="sm" defaultChecked aria-label="Follow-ups" />
        <span className="text-sm text-foreground">Follow-ups</span>
      </div>
    </Center>
  ),
  label: () => (
    <Center>
      <div className="w-full max-w-[240px] space-y-2">
        <Label htmlFor="preview-name">Workspace URL</Label>
        <Input id="preview-name" size="sm" placeholder="acme.ellora.dev" />
      </div>
    </Center>
  ),

  /* --- Navigation -------------------------------------------------------- */
  tabs: () => (
    <Center className="items-start">
      <div className="w-full max-w-[300px]">
        <Tabs defaultValue="design">
          <TabsList variant="pills" className="justify-start">
            <TabsTrigger value="design">Design</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="ship">Ship</TabsTrigger>
          </TabsList>
          <TabsContent value="design" className="text-sm text-muted">
            Tokens, components and docs.
          </TabsContent>
          <TabsContent value="code" className="text-sm text-muted">
            Copy-and-own TypeScript.
          </TabsContent>
          <TabsContent value="ship" className="text-sm text-muted">
            Deploy anywhere.
          </TabsContent>
        </Tabs>
      </div>
    </Center>
  ),
  breadcrumb: () => (
    <Center className="items-start">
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
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbList>
      </Breadcrumb>
    </Center>
  ),
  pagination: () => (
    <Center className="items-start">
      <Pagination page={2} pageCount={3} />
    </Center>
  ),
  "dropdown-menu": () => (
    <Center>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline">
            Actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Signed in as you@ellora.dev</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Publish</DropdownMenuItem>
          <DropdownMenuItem>
            <Settings className="size-4" /> Preferences
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Center>
  ),
  menubar: () => (
    <Center>
      <Menubar className="rounded-lg border border-line p-1">
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Close</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="edit">
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Center>
  ),

  /* --- Overlays ---------------------------------------------------------- */
  tooltip: () => (
    <Center className="flex-row gap-3">
      <Tooltip content="Current version — 1.0" placement="top">
        <IconButton aria-label="Version">
          <Bell className="size-4" />
        </IconButton>
      </Tooltip>
      <Tooltip content="Settings" placement="bottom">
        <IconButton aria-label="Settings">
          <Settings className="size-4" />
        </IconButton>
      </Tooltip>
    </Center>
  ),
  dialog: () => (
    <Center>
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm">Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete workspace?</DialogTitle>
            <DialogDescription>
              This removes everything — it cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm">
              Keep
            </Button>
            <Button variant="danger" size="sm">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Center>
  ),
  drawer: () => (
    <Center>
      <Drawer>
        <DrawerTrigger asChild>
          <Button size="sm" variant="outline">
            Open drawer
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DialogHeader>
            <DialogTitle>New widget</DialogTitle>
            <DialogBody className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Bell className="size-4" /> Alerts
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Search className="size-4" /> Search
              </Button>
            </DialogBody>
          </DialogHeader>
        </DrawerContent>
      </Drawer>
    </Center>
  ),
  sheet: () => (
    <Center>
      <Sheet>
        <SheetTrigger asChild>
          <Button size="sm" variant="outline">
            Open sheet
          </Button>
        </SheetTrigger>
        <SheetContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Theme, notifications and privacy.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Dark mode</span>
              <Switch size="sm" />
            </div>
          </DialogBody>
        </SheetContent>
      </Sheet>
    </Center>
  ),
  popover: () => (
    <Center>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <Search className="size-4" /> Shortcuts
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56">
          <p className="text-sm font-medium text-foreground">Quick actions</p>
          <div className="mt-2 space-y-1">
            {["New file", "Find in page"].map((action) => (
              <button
                key={action}
                type="button"
                className="w-full rounded-md px-2.5 py-1.5 text-left text-sm text-muted transition-colors hover:bg-soft hover:text-foreground"
              >
                {action}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </Center>
  ),
  "hover-card": () => (
    <Center>
      <div className="pointer-events-none">
        <HoverCard
          placement="top"
          content={
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-soft">
                <Sun className="size-4 text-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">ElloraUI</p>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  Components you actually own.
                </p>
              </div>
            </div>
          }
        >
          <button type="button" className="text-sm font-medium text-foreground underline underline-offset-4">
            @ellora/ui
          </button>
        </HoverCard>
      </div>
    </Center>
  ),

  /* --- Feedback ---------------------------------------------------------- */
  progress: () => (
    <Center className="w-full">
      <div className="w-full max-w-[240px] space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Deploying</span>
          <span className="text-xs text-faint">64%</span>
        </div>
        <Progress value={64} />
      </div>
    </Center>
  ),
  alert: () => (
    <Center>
      <div className="w-full max-w-[280px] space-y-2">
        <Alert variant="warning" title="Plan limit" className="text-sm">
          You are at 90% of your monthly quota.
        </Alert>
        <Alert variant="success" title="Deployed" className="text-sm">
          Build is live on production.
        </Alert>
      </div>
    </Center>
  ),
  spinner: () => (
    <Center className="flex-row gap-3">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <span className="ml-1 text-sm text-muted">Loading…</span>
    </Center>
  ),
  skeleton: () => (
    <Center>
      <div className="w-full max-w-[240px] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-2.5 w-2/3 rounded-full" />
            <Skeleton className="h-2 w-1/3 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </Center>
  ),
  toast: () => (
    <Center>
      <div className="w-full max-w-[260px] rounded-xl border border-line bg-surface p-3.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-success/10 text-success">
            <Check className="size-3" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">Settings saved</p>
            <p className="mt-0.5 text-[13px] leading-5 text-muted">
              Changes are live across the team.
            </p>
          </div>
        </div>
      </div>
    </Center>
  ),

  /* --- Layout ------------------------------------------------------------ */
  card: () => (
    <Center>
      <Card className="w-full max-w-[260px]">
        <CardHeader>
          <CardTitle>Project velocity</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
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
    </Center>
  ),
  "feature-card": () => <FeatureCardPreview />,
  "glass-card": () => <GlassCardPreview />,
  "image-card": () => <ImageCardPreview />,
  "product-card": () => <ProductCardPreview />,
  "profile-card": () => <ProfileCardPreview />,
  "spotlight-card": () => <SpotlightCardPreview />,
  "stats-card": () => <StatsCardPreview />,
  "tilt-card": () => <TiltCardPreview />,
  "dither-background": () => (
    <DitherBackground
      colorNum={4}
      pixelSize={2.5}
      mouseRadius={0.28}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          Waves that stay behind the message.
        </p>
      </Center>
    </DitherBackground>
  ),
  "hero-dither": () => (
    <HeroDither
      compact
      headingLevel={2}
      eyebrow={null}
      title={{
        lead: "Waves in the background.",
        highlight: "Clarity",
        trail: "in the foreground.",
      }}
      description="Dither waves drift behind the copy and soften around it."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ colorNum: 4, pixelSize: 2.5, mouseRadius: 0.28 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  "dot-field-background": () => (
    <DotFieldBackground
      spacing={22}
      dotSize={1.75}
      needleLength={11}
      radius={130}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          A field that notices the pointer.
        </p>
      </Center>
    </DotFieldBackground>
  ),
  "hero-dot-field": () => (
    <HeroDotField
      compact
      headingLevel={2}
      eyebrow={null}
      title={
        <>
          A calmer field.
          <span className="block text-muted">A sharper opening.</span>
        </>
      }
      description="Dots lean toward the pointer, then settle."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ spacing: 22, dotSize: 1.75, needleLength: 10 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  "aurora-background": () => (
    <AuroraBackground
      speed={0.8}
      blur={64}
      grain={0.35}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          Soft light that drifts behind the copy.
        </p>
      </Center>
    </AuroraBackground>
  ),
  "hero-aurora": () => (
    <HeroAurora
      compact
      headingLevel={2}
      eyebrow={null}
      title={{
        lead: "Light that drifts.",
        highlight: "Clarity",
        trail: "that stays.",
      }}
      description="Aurora light moves behind the copy and eases around it."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ speed: 0.8, grain: 0.3 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  "grid-spotlight-background": () => (
    <GridSpotlightBackground
      cellSize={40}
      radius={220}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          A grid that notices the pointer.
        </p>
      </Center>
    </GridSpotlightBackground>
  ),
  "hero-grid-spotlight": () => (
    <HeroGridSpotlight
      compact
      headingLevel={2}
      eyebrow={null}
      title={{
        lead: "A grid that listens.",
        highlight: "Focus",
        trail: "finds you.",
      }}
      description="A hairline grid catches a soft spotlight near the pointer."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ cellSize: 40, radius: 230 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  "flow-field-background": () => (
    <FlowFieldBackground
      particleCount={1200}
      speed={0.9}
      trailLength={16}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          A field in quiet motion.
        </p>
      </Center>
    </FlowFieldBackground>
  ),
  "hero-flow-field": () => (
    <HeroFlowField
      compact
      headingLevel={2}
      eyebrow={null}
      title={{
        lead: "A field in motion.",
        highlight: "Direction",
        trail: "without noise.",
      }}
      description="Thin particles follow a slow curl field behind the copy."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ particleCount: 1200, speed: 0.9, trailLength: 16 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  "halftone-background": () => (
    <HalftoneBackground
      spacing={22}
      maxDotSize={6.5}
      className="flex h-full w-full items-center justify-center"
    >
      <Center>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          Hero background
        </span>
        <p className="max-w-[230px] text-balance text-lg font-medium leading-tight tracking-[-0.03em] text-foreground">
          Dots that breathe in quiet waves.
        </p>
      </Center>
    </HalftoneBackground>
  ),
  "hero-halftone": () => (
    <HeroHalftone
      compact
      headingLevel={2}
      eyebrow={null}
      title={{
        lead: "Dots that breathe.",
        highlight: "Rhythm",
        trail: "in every mark.",
      }}
      description="A rotated halftone lattice pulses softly behind the copy."
      primaryAction={{ label: "Get started", href: "#" }}
      backgroundProps={{ spacing: 22, maxDotSize: 6.5 }}
      className="h-full min-h-full w-full items-center justify-center rounded-none border-0 px-5 py-2"
    />
  ),
  separator: () => (
    <Center>
      <div className="flex w-full max-w-[260px] items-center justify-between">
        <span className="text-sm text-faint">Left</span>
        <Separator orientation="vertical" className="h-8" />
        <span className="text-sm text-faint">Center</span>
        <Separator orientation="vertical" className="h-8" />
        <span className="text-sm text-faint">Right</span>
      </div>
    </Center>
  ),
  accordion: () => (
    <Center className="items-start">
      <Accordion type="single" collapsible defaultValue="item-1" className="w-full max-w-[300px]">
        <AccordionItem value="item-1">
          <AccordionTrigger className="px-4 py-2.5">
            What is ElloraUI?
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-3 text-sm text-muted">
            Copy-and-own components — typed, accessible, free.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger className="px-4 py-2.5">Is it free?</AccordionTrigger>
          <AccordionContent className="px-4 pb-3 text-sm text-muted">
            Yes — every component ships MIT licensed.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Center>
  ),
  collapsible: () => (
    <Center className="items-start">
      <Collapsible className="w-full max-w-[280px]">
        <CollapsibleTrigger className="w-full rounded-lg border border-line bg-surface px-4 py-2.5 text-left">
          <span className="text-sm font-medium text-foreground">Advanced</span>
        </CollapsibleTrigger>
        <CollapsibleContent>Safe defaults for every edge case.</CollapsibleContent>
        <CollapseOpen />
      </Collapsible>
    </Center>
  ),
  "scroll-area": () => (
    <Center className="items-start">
      <ScrollArea className="h-24 w-full max-w-[280px] rounded-lg border border-line bg-surface">
        <div className="space-y-1.5 p-3 text-[13px] leading-5 text-muted">
          {Array.from({ length: 6 }, (_, i) => (
            <p key={i}>Notification line {i + 1}</p>
          ))}
        </div>
      </ScrollArea>
    </Center>
  ),

  /* --- Data -------------------------------------------------------------- */
  avatar: () => (
    <Center className="flex-row gap-3">
      <Avatar aria-label="Ava Carter" fallback="AC" />
      <Avatar aria-label="Ryan Okafor" fallback="RO" shape="rounded" />
      <Avatar aria-label="Mara Lee" fallback="ML" size="lg" />
    </Center>
  ),
  table: () => (
    <Center className="items-start">
      <div className="w-full max-w-[320px] overflow-hidden rounded-lg border border-line">
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-3 py-2">Project</TableHead>
              <TableHead className="px-3 py-2" align="right">
                Usage
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="px-3 py-2 font-medium text-foreground">Aurora</TableCell>
              <TableCell className="px-3 py-2 text-right">8.2 GB</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="px-3 py-2 font-medium text-foreground">Halcyon</TableCell>
              <TableCell className="px-3 py-2 text-right">0.4 GB</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="px-3 py-2 font-medium text-foreground">Nova</TableCell>
              <TableCell className="px-3 py-2 text-right">1.9 GB</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </Center>
  ),
  "data-table": () => {
    interface Row {
      id: string;
      name: string;
      status: string;
    }
    const columns: DataTableColumn<Row>[] = [
      {
        id: "name",
        header: "Name",
        cell: (row) => (
          <span className="font-medium text-foreground">{row.name}</span>
        ),
      },
      {
        id: "status",
        header: "Status",
        align: "right",
        cell: (row) => <Badge variant="soft">{row.status}</Badge>,
      },
    ];
    const rows: Row[] = [
      { id: "a", name: "Aurora", status: "Active" },
      { id: "b", name: "Halcyon", status: "Active" },
      { id: "c", name: "Nova", status: "Paused" },
    ];
    return (
      <Center className="items-start">
        <div className="w-full max-w-[320px]">
          <DataTable columns={columns} data={rows} density="compact" />
        </div>
      </Center>
    );
  },
};

function CollapseOpen() {
  return (
    <Collapsible>
      <CollapsibleTrigger className="mt-2 text-sm text-accent-foreground">
        Open
      </CollapsibleTrigger>
      <CollapsibleContent>One more collapsible, fully interactive.</CollapsibleContent>
    </Collapsible>
  );
}