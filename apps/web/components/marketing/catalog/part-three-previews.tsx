"use client";

import * as React from "react";

import {
  AsyncButton,
  Badge,
  BottomTabBar,
  Button,
  ButtonToProgress,
  CopyButton,
  Dock,
  DynamicIslandNav,
  ExpandingSidebarRail,
  FloatingNavbar,
  FullscreenMenu,
  HoldToConfirmButton,
  Input,
  LiquidHeart,
  MagneticButton,
  MorphingDialog,
  MorphingDialogHero,
  MorphingDialogMeta,
  MorphingDialogTitle,
  MorphingPanel,
  NotchNavbar,
  OriginAwareMenu,
  ReactionButton,
  SearchExpand,
  ShimmerBorderButton,
  SkeletonHandoff,
  SlideToConfirm,
  SlidingTabs,
  SpeedDialFab,
  SplitButton,
  TextMorph,
  ToastStack,
  TocScrollSpy,
  VelocityTilt,
  toast,
  type MorphingPanelView,
} from "@elloraui/ui";

import {
  Activity,
  Bell,
  Calendar,
  Compass,
  FileText,
  Folder,
  Home,
  LayoutDashboard,
  MessageSquare,
  Package,
  Rocket,
  Settings,
  User,
} from "lucide-react";

import { releaseDetail } from "@/components/docs/demos/morphing-dialog.data";
import { dnsRecords } from "@/components/docs/demos/morphing-panel.data";
import { releasePhrases } from "@/components/docs/demos/text-morph.data";
import { toastMessages } from "@/components/docs/demos/toast-stack.data";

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

const navItems = [
  { label: "Overview", href: "#overview", icon: Compass },
  { label: "Deployments", href: "#deployments", icon: Rocket },
  { label: "Usage", href: "#usage", icon: Activity },
  { label: "Changelog", href: "#changelog", icon: FileText },
];

const dockItems = [
  { id: "inbox", label: "Inbox", icon: MessageSquare },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "files", label: "Files", icon: Folder },
  { id: "editor", label: "Editor", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
];

const railItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  {
    id: "deployments",
    label: "Deployments",
    icon: Rocket,
    children: [
      { id: "production", label: "Production" },
      { id: "preview", label: "Preview" },
    ],
  },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
];

const tocHeadings = [
  { id: "preview-overview", label: "Overview", level: 2 as const },
  { id: "preview-install", label: "Installation", level: 2 as const },
  { id: "preview-cli", label: "CLI", level: 3 as const },
  { id: "preview-usage", label: "Usage", level: 2 as const },
  { id: "preview-a11y", label: "Accessibility", level: 2 as const },
];

function ContainedNav({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [transform:translateZ(0)]">
      {children}
    </div>
  );
}


function MorphingDialogCatalogPreview() {
  return (
    <Center>
      <div className="w-full max-w-[236px]">
        <MorphingDialog
          triggerClassName="rounded-xl"
          trigger={
            <article className="rounded-[var(--radius-xl)] border border-line bg-surface p-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <MorphingDialogMeta className="font-mono text-[10px] uppercase tracking-[0.08em]">
                  {releaseDetail.eyebrow}
                </MorphingDialogMeta>
                <Badge variant="soft" className="text-[10px]">
                  {releaseDetail.status}
                </Badge>
              </div>
              <MorphingDialogTitle className="mt-1.5 text-[13px] leading-5">
                {releaseDetail.title}
              </MorphingDialogTitle>
              <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted">
                {releaseDetail.summary}
              </p>
              <MorphingDialogHero className="mt-2.5 rounded-lg border border-line bg-soft p-2">
                <div className="flex items-center justify-between text-[10px] text-faint">
                  <span className="font-mono">{releaseDetail.version}</span>
                  <span>{releaseDetail.timings[0].value} build</span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-surface"
                >
                  <span className="w-[64%] bg-foreground/80" />
                  <span className="w-[24%] bg-foreground/40" />
                  <span className="w-[12%] bg-foreground/20" />
                </div>
              </MorphingDialogHero>
            </article>
          }
        >
          <div className="p-4 pt-12">
            <MorphingDialogTitle>{releaseDetail.title}</MorphingDialogTitle>
          </div>
        </MorphingDialog>
      </div>
      <p className="text-[11px] text-faint">
        Card and modal share one layout id.
      </p>
    </Center>
  );
}

function TextMorphCatalogPreview() {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % releasePhrases.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const phrase = releasePhrases[index] ?? releasePhrases[0];

  return (
    <Center>
      <div className="flex w-full max-w-[250px] flex-col items-center gap-2 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          Rollout status
        </span>
        <div className="flex min-h-[52px] items-center justify-center">
          <TextMorph
            as="p"
            text={phrase.text}
            className="text-[17px] font-medium leading-6 tracking-[-0.02em] text-foreground"
          />
        </div>
        <span className="text-[11px] text-faint">
          Surviving characters glide in place.
        </span>
      </div>
    </Center>
  );
}

function MorphingPanelCatalogPreview() {
  const [step, setStep] = React.useState<"domain" | "dns">("domain");

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((current) => (current === "domain" ? "dns" : "domain"));
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const views: MorphingPanelView[] = [
    {
      id: "domain",
      title: "Connect a domain",
      content: (
        <div className="w-[186px] max-w-full space-y-2">
          <p className="text-[11px] leading-4 text-muted">
            Enter the domain you want to serve.
          </p>
          <Input
            aria-label="Domain preview"
            defaultValue="acme.com"
            readOnly
            tabIndex={-1}
            className="h-9 text-xs"
          />
          <Button
            tabIndex={-1}
            className="pointer-events-none h-9 w-full text-xs"
          >
            Continue
          </Button>
        </div>
      ),
    },
    {
      id: "dns",
      title: "Add DNS records",
      content: (
        <div className="w-[216px] max-w-full space-y-2">
          {dnsRecords.map((record) => (
            <div
              key={record.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-line bg-background px-2.5 py-2"
            >
              <div className="min-w-0">
                <p className="font-mono text-[10px] text-faint">
                  {record.type} · {record.host}
                </p>
                <p className="truncate font-mono text-[11px] text-foreground">
                  {record.value}
                </p>
              </div>
              <CopyButton
                variant="icon"
                value={record.value}
                label={`Copy ${record.type} record`}
                tabIndex={-1}
                className="pointer-events-none size-8 shrink-0"
              />
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <Center>
      <div className="w-[244px] max-w-full">
        <MorphingPanel view={step} views={views} headingLevel={4} />
      </div>
      <p className="text-[11px] text-faint">
        Width and height ease to each measured view.
      </p>
    </Center>
  );
}

function ToastStackCatalogPreview() {
  React.useEffect(() => {
    const handle = toast({
      id: "catalog-toast-preview",
      title: toastMessages.saved.title,
      description: toastMessages.saved.description,
      duration: 0,
    });
    return () => handle.dismiss("manual");
  }, []);

  return (
    <Center>
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          Notifications
        </span>
        <p className="max-w-[214px] text-[13px] leading-5 text-muted">
          Stacked cards fan out on hover and dismiss with a swipe.
        </p>
      </div>
      <ToastStack
        position="bottom-right"
        hotkey={null}
        className="[&_[data-slot=toast-position]]:w-[19rem]"
      />
    </Center>
  );
}

export const partThreePreviews: Record<string, () => React.ReactElement> = {
  "floating-navbar": () => (
    <ContainedNav>
      <FloatingNavbar
        items={navItems}
        activeHref="#deployments"
        hideOnScroll={false}
        logo={
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded bg-foreground text-[9px] font-semibold text-background">
              A
            </span>
            Aperture
          </span>
        }
        actions={
          <Button size="xs" className="h-7 rounded-full px-2.5 text-[11px]">
            New project
          </Button>
        }
      />
      <div className="absolute inset-x-0 bottom-6 px-6 text-center">
        <p className="text-[13px] font-medium text-foreground">Deployments</p>
        <p className="mt-1 text-[11px] text-faint">
          Scroll-aware reveal and a measured active pill.
        </p>
      </div>
    </ContainedNav>
  ),
  "notch-navbar": () => (
    <ContainedNav>
      <NotchNavbar
        title="Deployments"
        defaultOpen
        logo={
          <span className="inline-flex size-5 items-center justify-center rounded bg-foreground font-mono text-[9px] text-background">
            AP
          </span>
        }
        links={navItems}
        status="All systems operational"
      />
      <div className="absolute inset-x-0 bottom-6 px-6 text-center">
        <p className="text-[11px] leading-5 text-faint">
          A true curved notch, with quick links in the tray.
        </p>
      </div>
    </ContainedNav>
  ),
  "dynamic-island-nav": () => (
    <Center>
      <DynamicIslandNav items={navItems} activeHref="#deployments" />
      <p className="text-[11px] text-faint">
        Idle, expanded and transient status in one surface.
      </p>
    </Center>
  ),
  "sliding-tabs": () => (
    <Center>
      <SlidingTabs
        aria-label="Preview sections"
        items={[
          { value: "overview", label: "Overview" },
          { value: "deployments", label: "Deployments" },
          { value: "usage", label: "Usage" },
        ]}
        defaultValue="deployments"
      />
      <SlidingTabs
        aria-label="Preview layout"
        variant="pill"
        items={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
          { value: "compact", label: "Compact" },
        ]}
      />
    </Center>
  ),
  dock: () => (
    <Center>
      <div className="rounded-2xl border border-line bg-soft/40 px-3 pb-2 pt-3">
        <Dock items={dockItems} activeId="editor" baseSize={42} />
      </div>
      <p className="text-[11px] text-faint">
        Pointer-proximity magnification, no bounce.
      </p>
    </Center>
  ),
  "bottom-tab-bar": () => (
    <Center className="px-0">
      <div className="relative h-[190px] w-full max-w-[240px] overflow-hidden rounded-2xl border border-line bg-background [transform:translateZ(0)]">
        <div className="p-3">
          <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-faint">
            Orders
          </p>
          <p className="mt-0.5 text-sm font-medium tracking-tight text-foreground">
            Recent activity
          </p>
          <div className="mt-2 space-y-1.5">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-md border border-line bg-surface px-2 py-1.5"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-medium text-foreground">
                  <Package className="size-3 text-faint" aria-hidden="true" />
                  Order #104{item}
                </span>
                <span className="text-[9px] text-faint">Tomorrow</span>
              </div>
            ))}
          </div>
        </div>
        <BottomTabBar
          label="Preview shop navigation"
          defaultValue="orders"
          className="mx-0 max-w-none"
          items={[
            { id: "home", label: "Home", icon: Home },
            { id: "orders", label: "Orders", icon: Package },
            { id: "inbox", label: "Inbox", icon: Bell, badge: 3 },
            { id: "account", label: "Account", icon: User },
          ]}
        />
      </div>
    </Center>
  ),
  "expanding-sidebar-rail": () => (
    <Center className="px-0">
      <div className="flex h-[190px] w-full max-w-[280px] overflow-hidden rounded-xl border border-line bg-background">
        <ExpandingSidebarRail
          items={railItems}
          activeId="overview"
          defaultExpanded
          heading="Aperture"
        />
        <div className="min-w-0 flex-1 p-3">
          <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-faint">
            Workspace
          </p>
          <p className="mt-1 text-xs font-medium text-foreground">
            Deployment overview
          </p>
          <p className="mt-1 text-[10px] leading-4 text-muted">
            Tooltips on hover, labels on focus, and a pin for staying open.
          </p>
        </div>
      </div>
    </Center>
  ),
  "fullscreen-menu": () => (
    <Center>
      <FullscreenMenu items={navItems} eyebrow="ElloraUI" />
      <p className="max-w-[220px] text-center text-[11px] leading-4 text-faint">
        A full-page overlay with a clip-path reveal and staggered rows.
      </p>
    </Center>
  ),
  "toc-scroll-spy": () => (
    <Center className="items-start">
      <TocScrollSpy headings={tocHeadings} className="max-w-[200px]" />
    </Center>
  ),
  "magnetic-button": () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <MagneticButton size="sm">Deploy changes</MagneticButton>
        <MagneticButton size="sm" variant="outline">
          Preview
        </MagneticButton>
      </div>
      <p className="text-[11px] text-faint">
        Pointer proximity with a stronger inner label.
      </p>
    </Center>
  ),
  "shimmer-border-button": () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <ShimmerBorderButton className="text-sm">Generate report</ShimmerBorderButton>
        <ShimmerBorderButton variant="primary" trigger="always">
          Sync workspace
        </ShimmerBorderButton>
      </div>
      <p className="text-[11px] text-faint">
        A one-pixel conic sweep around a flat surface.
      </p>
    </Center>
  ),
  "hold-to-confirm-button": () => (
    <Center>
      <HoldToConfirmButton label="Hold to delete project" />
      <p className="text-[11px] text-faint">
        Linear progress; release early to cancel.
      </p>
    </Center>
  ),
  "slide-to-confirm": () => (
    <Center>
      <div className="w-full max-w-[280px]">
        <SlideToConfirm label="Slide to deploy" />
      </div>
      <p className="text-[11px] text-faint">
        End resistance, spring snap-back, keyboard fallback.
      </p>
    </Center>
  ),
  "async-button": () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <AsyncButton size="sm">Save changes</AsyncButton>
        <AsyncButton size="sm" variant="outline" loadingLabel="Publishing…">
          Publish
        </AsyncButton>
      </div>
      <p className="text-[11px] text-faint">
        Idle, loading, success and error in place.
      </p>
    </Center>
  ),
  "copy-button": () => (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <CopyButton value="pnpm add @elloraui/ui" />
        <CopyButton variant="icon" value="pnpm add @elloraui/ui" />
        <CopyButton variant="inline-code" value="pnpm add @elloraui/ui" />
      </div>
      <p className="text-[11px] text-faint">
        A stroke-drawn check and a quiet label swap.
      </p>
    </Center>
  ),
  "split-button": () => (
    <Center>
      <SplitButton
        size="sm"
        menuItems={[
          { label: "Deploy to staging", icon: Rocket },
          { label: "Deploy to preview", icon: Compass },
          { label: "Delete deployment", icon: Settings, danger: true },
        ]}
      >
        Deploy
      </SplitButton>
      <p className="text-[11px] text-faint">
        One action, one menu, one shared focus ring.
      </p>
    </Center>
  ),
  "speed-dial-fab": () => (
    <Center>
      <div className="relative flex h-[120px] w-full max-w-[220px] items-end justify-end rounded-xl border border-line bg-background p-3">
        <SpeedDialFab
          fixed={false}
          direction="arc"
          label="Preview actions"
          actions={[
            { id: "deploy", label: "New deployment", icon: Rocket },
            { id: "upload", label: "Upload build", icon: FileText },
            { id: "invite", label: "Invite teammate", icon: User },
          ]}
          className="size-11"
        />
      </div>
      <p className="text-[11px] text-faint">
        A staggered fan with focus returning to the FAB.
      </p>
    </Center>
  ),
  "reaction-button": () => (
    <Center>
      <div className="flex items-center gap-2">
        <ReactionButton count={128} defaultActive />
        <Button variant="ghost" size="sm">
          Share
        </Button>
      </div>
      <p className="text-[11px] text-faint">
        Odometer digits and a self-cleaning particle burst.
      </p>
    </Center>
  ),
  "button-to-progress": () => (
    <Center>
      <ButtonToProgress label="Export report" size="sm" duration={3000} />
      <p className="text-[11px] text-faint">
        One grid cell holds every phase; the fill scales, nothing reflows.
      </p>
    </Center>
  ),
  "liquid-heart": () => (
    <Center>
      <div className="flex items-center gap-3">
        <LiquidHeart defaultLiked count={128} />
        <span className="text-xs text-muted">Helpful release notes</span>
      </div>
      <p className="text-[11px] text-faint">
        A two-part wave on a spring inside an SVG heart clip.
      </p>
    </Center>
  ),
  "origin-aware-menu": () => (
    <Center>
      <OriginAwareMenu
        trigger="Project actions"
        align="start"
        items={[
          { id: "duplicate", label: "Duplicate project" },
          { id: "archive", label: "Archive project" },
        ]}
      />
      <p className="text-[11px] text-faint">
        Scales from the trigger point and flips to stay in view.
      </p>
    </Center>
  ),
  "search-expand": () => (
    <Center>
      <div className="w-full max-w-[260px]">
        <SearchExpand placeholder="Search docs…" searchLabel="Preview search" />
      </div>
      <p className="text-[11px] text-faint">
        Unrolls with clip-path; Escape folds it back.
      </p>
    </Center>
  ),
  "velocity-tilt": () => (
    <Center>
      <VelocityTilt className="w-full max-w-[240px] p-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-faint">
          v0.3.0
        </p>
        <p className="mt-1.5 text-sm font-medium text-foreground">
          Navigation and spatial motion
        </p>
        <p className="mt-1 text-[11px] leading-4 text-muted">
          28 components added, no breaking changes.
        </p>
      </VelocityTilt>
      <p className="text-[11px] text-faint">
        Smoothed pointer velocity tilts the card on a spring.
      </p>
    </Center>
  ),
  "skeleton-handoff": () => (
    <Center>
      <div className="w-full max-w-[240px]">
        <SkeletonHandoff loading={false} lines={2}>
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-sm font-medium text-foreground">
              Workspace digest
            </p>
            <p className="mt-1 text-[11px] leading-4 text-muted">
              24 deploys · 1m 42s median build
            </p>
          </div>
        </SkeletonHandoff>
      </div>
      <p className="text-[11px] text-faint">
        Skeleton and content share one grid cell.
      </p>
    </Center>
  ),
  "morphing-dialog": () => <MorphingDialogCatalogPreview />,
  "text-morph": () => <TextMorphCatalogPreview />,
  "morphing-panel": () => <MorphingPanelCatalogPreview />,
  "toast-stack": () => <ToastStackCatalogPreview />,
};

