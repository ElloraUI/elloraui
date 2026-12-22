"use client";

import * as React from "react";

import {
  BottomTabBar,
  Button,
  Dock,
  DynamicIslandNav,
  ExpandingSidebarRail,
  FloatingNavbar,
  FullscreenMenu,
  NotchNavbar,
  OriginAwareMenu,
  SearchExpand,
  SlidingTabs,
  TocScrollSpy,
  type DynamicIslandNavHandle,
  type NavItem,
  type SidebarRailItem,
  type TocHeading,
} from "@elloraui/ui";

import {
  Activity,
  Archive,
  ArrowRightLeft,
  Bell,
  Calendar,
  Compass,
  Copy,
  FileText,
  Folder,
  Home,
  LayoutDashboard,
  MessageSquare,
  Package,
  Rocket,
  Settings,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";

import { projectMenuActions } from "./origin-aware-menu.data";
import { searchDocs } from "./search-expand.data";

const navItems: NavItem[] = [
  { label: "Overview", href: "#overview", icon: Compass },
  { label: "Deployments", href: "#deployments", icon: Rocket },
  { label: "Usage", href: "#usage", icon: Activity },
  { label: "Changelog", href: "#changelog", icon: FileText },
];

export function FloatingNavbarDemo() {
  return (
    <div className="relative h-64 w-full max-w-3xl overflow-hidden rounded-xl border border-line bg-background [transform:translateZ(0)]">
      <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-60" />
      <FloatingNavbar
        items={navItems}
        activeHref="#deployments"
        hideOnScroll={false}
        logo={
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-[11px] font-semibold text-background">
              A
            </span>
            Aperture
          </span>
        }
        actions={
          <Button size="xs" className="h-8 rounded-full px-3">
            New project
          </Button>
        }
      />
      <div className="absolute inset-x-0 bottom-5 px-6 text-center">
        <p className="text-sm font-medium text-foreground">Deployments</p>
        <p className="mt-1 text-xs text-faint">
          Anchored here for the preview; on a scrollable page it tucks away and
          returns on scroll up.
        </p>
      </div>
    </div>
  );
}

export function NotchNavbarDemo() {
  return (
    <div className="relative h-64 w-full max-w-2xl overflow-hidden rounded-xl border border-line bg-background [transform:translateZ(0)]">
      <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-60" />
      <NotchNavbar
        title="Deployments"
        logo={
          <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground font-mono text-[11px] text-background">
            E
          </span>
        }
        links={navItems}
        status="All systems operational"
      />
      <div className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-1.5 px-6 text-center">
        <p className="text-sm font-medium text-foreground">Hover, focus or click the notch</p>
        <p className="text-xs text-faint">
          Esc or a click outside closes the tray and returns focus.
        </p>
      </div>
    </div>
  );
}

export function DynamicIslandNavDemo() {
  const islandRef = React.useRef<DynamicIslandNavHandle>(null);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <DynamicIslandNav
        ref={islandRef}
        items={navItems}
        activeHref="#deployments"
      />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => islandRef.current?.notify("Deploy finished")}
        >
          Notify: deploy finished
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => islandRef.current?.notify("Preview is ready")}
        >
          Notify: preview ready
        </Button>
      </div>
      <p className="max-w-sm text-center text-xs leading-5 text-faint">
        Click the compact island to expand navigation, then notify it to watch
        the container resize and its progress ring fill.
      </p>
    </div>
  );
}

export function SlidingTabsDemo() {
  const [view, setView] = React.useState("overview");
  const [layout, setLayout] = React.useState("grid");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-5">
      <SlidingTabs
        aria-label="Project sections"
        items={[
          {
            value: "overview",
            label: "Overview",
            icon: <LayoutDashboard />,
          },
          { value: "deployments", label: "Deployments", icon: <Rocket /> },
          { value: "usage", label: "Usage", icon: <Activity /> },
          { value: "changelog", label: "Changelog", icon: <FileText /> },
        ]}
        value={view}
        onValueChange={setView}
      />
      <p className="text-xs text-faint">
        Showing <span className="font-medium text-foreground">{view}</span>
      </p>
      <SlidingTabs
        aria-label="Layout density"
        variant="pill"
        items={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
          { value: "compact", label: "Compact" },
        ]}
        value={layout}
        onValueChange={setLayout}
      />
      <p className="max-w-sm text-center text-xs leading-5 text-faint">
        Drag across the pill tabs to scrub; the indicator stretches with
        velocity and snaps to the nearest tab on release.
      </p>
    </div>
  );
}

const dockApps = [
  { id: "inbox", label: "Inbox", icon: MessageSquare },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "files", label: "Files", icon: Folder },
  { id: "editor", label: "Editor", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
];

export function DockDemo() {
  const [active, setActive] = React.useState("editor");
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex h-36 w-full max-w-md items-end justify-center rounded-xl border border-line bg-soft/40 px-4 pb-5">
        <Dock items={dockApps} activeId={active} onSelect={setActive} />
      </div>
      <p className="text-xs text-faint">
        Move the pointer across the dock — smooth falloff, no bounce.
      </p>
    </div>
  );
}

export function BottomTabBarDemo() {
  const [tab, setTab] = React.useState("orders");
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[28px] border border-line bg-surface p-2 shadow-sm">
      <div className="relative h-[430px] overflow-hidden rounded-[22px] border border-line bg-background [transform:translateZ(0)]">
        <div className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
            {tab}
          </p>
          <p className="mt-1 text-lg font-medium tracking-tight text-foreground">
            {tab === "orders"
              ? "Orders"
              : tab === "inbox"
                ? "Inbox"
                : tab === "home"
                  ? "Home"
                  : "Account"}
          </p>
          <div className="mt-4 space-y-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-7 items-center justify-center rounded-md bg-soft text-faint">
                    <Package className="size-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      Order #104{item}
                    </p>
                    <p className="text-[11px] text-faint">Ships tomorrow</p>
                  </div>
                </div>
                <ChevronMark />
              </div>
            ))}
          </div>
        </div>
        <BottomTabBar
          label="Shop navigation"
          value={tab}
          onValueChange={setTab}
          className="mx-0 max-w-none"
          items={[
            { id: "home", label: "Home", icon: Home },
            { id: "orders", label: "Orders", icon: Package },
            { id: "inbox", label: "Inbox", icon: Bell, badge: 3 },
            { id: "account", label: "Account", icon: User },
          ]}
        />
      </div>
    </div>
  );
}

function ChevronMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5 text-faint"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  );
}

const railItems: SidebarRailItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "#overview" },
  {
    id: "deployments",
    label: "Deployments",
    icon: Rocket,
    children: [
      { id: "production", label: "Production", href: "#production" },
      { id: "preview", label: "Preview", href: "#preview" },
    ],
  },
  { id: "analytics", label: "Analytics", icon: Activity, href: "#analytics" },
  { id: "settings", label: "Settings", icon: Settings, href: "#settings" },
];

function withRailSelection(
  items: SidebarRailItem[],
  setActive: (id: string) => void
): SidebarRailItem[] {
  return items.map((item) => {
    const { href: _href, children, ...rest } = item;
    void _href;
    return {
      ...rest,
      onClick: () => setActive(item.id),
      children: children ? withRailSelection(children, setActive) : undefined,
    };
  });
}

export function ExpandingSidebarRailDemo() {
  const [active, setActive] = React.useState("overview");
  return (
    <div className="flex h-80 w-full max-w-xl overflow-hidden rounded-xl border border-line bg-background">
      <ExpandingSidebarRail
        items={withRailSelection(railItems, setActive)}
        activeId={active}
        heading="Aperture"
      />
      <div className="min-w-0 flex-1 p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          Workspace
        </p>
        <p className="mt-1 text-sm font-medium text-foreground">
          Deployment overview
        </p>
        <p className="mt-2 max-w-xs text-xs leading-5 text-muted">
          Hover an icon for its tooltip; hold briefly or focus the rail to
          reveal labels and nested links. Pin it open with the header button.
        </p>
      </div>
    </div>
  );
}

const menuItems = [
  { label: "Overview", href: "#overview", description: "Components, blocks and templates" },
  { label: "Deployments", href: "#deployments", description: "Environments and release history" },
  { label: "Changelog", href: "#changelog", description: "What shipped this week" },
  { label: "Settings", href: "#settings", description: "Workspace preferences" },
];

export function FullscreenMenuDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <FullscreenMenu
        items={menuItems}
        eyebrow="ElloraUI"
        footer={
          <>
            <span>Monochrome components for Tailwind CSS</span>
            <span className="font-mono text-[11px]">v0.3.0</span>
          </>
        }
      />
      <p className="max-w-xs text-center text-xs leading-5 text-faint">
        Click the button to reveal the full-page menu from its position. Escape
        closes it and restores focus.
      </p>
    </div>
  );
}

const tocHeadings: TocHeading[] = [
  { id: "toc-demo-overview", label: "Overview", level: 2 },
  { id: "toc-demo-install", label: "Installation", level: 2 },
  { id: "toc-demo-cli", label: "CLI", level: 3 },
  { id: "toc-demo-manual", label: "Manual", level: 3 },
  { id: "toc-demo-usage", label: "Usage", level: 2 },
  { id: "toc-demo-accessibility", label: "Accessibility", level: 2 },
];

export function TocScrollSpyDemo() {
  return (
    <div className="mx-auto flex w-full max-w-2xl gap-8">
      <article className="min-w-0 flex-1 space-y-16 pb-10">
        <section>
          <h2 id="toc-demo-overview" className="text-xl font-medium tracking-tight text-foreground">
            Overview
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Scroll this preview panel to watch the vertical indicator move to
            the active heading while the reading progress fill advances along
            the rail.
          </p>
        </section>
        <section>
          <h2 id="toc-demo-install" className="text-xl font-medium tracking-tight text-foreground">
            Installation
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Add the component from the CLI or copy the source manually into
            your project.
          </p>
          <h3 id="toc-demo-cli" className="mt-10 text-base font-medium tracking-tight text-foreground">
            CLI
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            The CLI bundles styles and local helpers so the component works
            immediately.
          </p>
          <h3 id="toc-demo-manual" className="mt-10 text-base font-medium tracking-tight text-foreground">
            Manual
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            Fetch the registry JSON and place the files under components/ui.
          </p>
        </section>
        <section>
          <h2 id="toc-demo-usage" className="text-xl font-medium tracking-tight text-foreground">
            Usage
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Pass heading ids in document order. Each link sets scroll-margin-top
            from the offset prop and smoothly scrolls to its target.
          </p>
          <div className="mt-4 h-32 rounded-xl border border-line bg-soft/50" />
        </section>
        <section>
          <h2 id="toc-demo-accessibility" className="text-xl font-medium tracking-tight text-foreground">
            Accessibility
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            The nav landmark is labelled, the active link gets aria-current, and
            clicking respects reduced motion.
          </p>
          <div className="mt-4 h-24 rounded-xl border border-line bg-soft/50" />
        </section>
      </article>
      <TocScrollSpy
        headings={tocHeadings}
        className="sticky top-2 hidden w-36 shrink-0 self-start sm:block"
      />
    </div>
  );
}


function projectActionIcon(id: string) {
  const className = "size-4";
  switch (id) {
    case "duplicate":
      return <Copy className={className} />;
    case "invite":
      return <UserPlus className={className} />;
    case "archive":
      return <Archive className={className} />;
    case "transfer":
      return <ArrowRightLeft className={className} />;
    default:
      return <Trash2 className={className} />;
  }
}

export function OriginAwareMenuDemo() {
  const [result, setResult] = React.useState("");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <OriginAwareMenu
        trigger="Project actions"
        menuLabel="Project actions"
        align="start"
        items={projectMenuActions.map((action) => ({
          ...action,
          icon: projectActionIcon(action.id),
          onSelect: () => setResult(`${action.label} selected`),
        }))}
      />
      <p className="min-h-4 text-center text-xs text-faint" role="status">
        {result || "Open the menu: it scales from the trigger and flips if space runs out."}
      </p>
    </div>
  );
}

export function SearchExpandDemo() {
  const [query, setQuery] = React.useState("");
  const [submitted, setSubmitted] = React.useState("");
  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? searchDocs.filter((doc) =>
        [doc.title, doc.section, doc.summary, ...doc.terms].some((value) =>
          value.toLowerCase().includes(normalized)
        )
      )
    : [];

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <SearchExpand
        hotkey="/"
        value={query}
        onValueChange={setQuery}
        onSubmit={(value) => setSubmitted(value)}
        placeholder="Search docs…"
        searchLabel="Search documentation"
      />
      <div className="min-h-[132px] w-full max-w-sm">
        {normalized ? (
          matches.length > 0 ? (
            <ul aria-label="Search results" className="grid gap-2">
              {matches.slice(0, 3).map((doc) => (
                <li
                  key={doc.id}
                  className="rounded-lg border border-line bg-surface px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-foreground">
                      {doc.title}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
                      {doc.section}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    {doc.summary}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs text-faint">
              No docs match “{query.trim()}”. Try “tokens” or “dialog”.
            </p>
          )
        ) : (
          <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs leading-5 text-faint">
            Press <kbd className="rounded border border-line bg-soft px-1 font-mono">/</kbd>{" "}
            to open search, or focus the field. Escape collapses it again.
          </p>
        )}
      </div>
      <p className="min-h-4 text-center text-xs text-faint" role="status" aria-live="polite">
        {submitted
          ? `Submitted search for “${submitted}”`
          : "Expand on focus, clear with the × button, submit with Enter."}
      </p>
    </div>
  );
}
