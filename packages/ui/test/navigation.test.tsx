import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BottomTabBar,
  Dock,
  DynamicIslandNav,
  ExpandingSidebarRail,
  FloatingNavbar,
  FullscreenMenu,
  NotchNavbar,
  SlidingTabs,
  TocScrollSpy,
  type DynamicIslandNavHandle,
} from "../src";
import {
  Activity,
  Bell,
  Compass,
  FileText,
  Home,
  LayoutDashboard,
  Package,
  Rocket,
  Settings,
  User,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "#overview", icon: Compass },
  { label: "Deployments", href: "#deployments", icon: Rocket },
  { label: "Usage", href: "#usage", icon: Activity },
  { label: "Changelog", href: "#changelog", icon: FileText },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("FloatingNavbar", () => {
  it("renders navigation and marks the active page", () => {
    render(<FloatingNavbar items={navItems} activeHref="#deployments" />);

    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Deployments/ })
    ).toHaveAttribute("aria-current", "page");
  });

  it("toggles the compact menu with aria-expanded", async () => {
    const user = userEvent.setup();
    render(<FloatingNavbar items={navItems} activeHref="#usage" />);

    const trigger = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);

    expect(
      screen.getByRole("button", { name: "Close navigation menu" })
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("forwards its ref to the nav element", () => {
    const ref = createRef<HTMLElement>();
    render(<FloatingNavbar ref={ref} items={navItems} />);

    expect(ref.current).toBe(
      screen.getByRole("navigation", { name: "Primary" })
    );
  });
});

describe("NotchNavbar", () => {
  it("opens the quick-links tray and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<NotchNavbar title="Deployments" links={navItems} />);

    const trigger = screen.getByRole("button", { name: "Deployments" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: "Quick links" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("closes hover and click states with Escape without reopening on refocus", async () => {
    const user = userEvent.setup();
    const onMouseEnter = vi.fn();
    const onMouseLeave = vi.fn();
    render(
      <NotchNavbar
        title="Deployments"
        links={navItems}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      />
    );

    const trigger = screen.getByRole("button", { name: "Deployments" });
    await user.hover(trigger);
    expect(onMouseEnter).toHaveBeenCalled();
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();

    await user.unhover(trigger);
    expect(onMouseLeave).toHaveBeenCalled();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("DynamicIslandNav", () => {
  it("moves between idle, expanded and action states", async () => {
    const user = userEvent.setup();
    const ref = createRef<DynamicIslandNavHandle>();

    render(
      <DynamicIslandNav
        ref={ref}
        items={navItems}
        activeHref="#deployments"
      />
    );

    const idle = screen.getByRole("button", {
      name: /Open navigation. Current section: Deployments/,
    });
    await user.click(idle);

    expect(
      screen.getByRole("navigation", { name: "Primary" })
    ).toBeInTheDocument();

    act(() => ref.current?.notify("Deploy finished"));

    expect(screen.getByRole("status")).toHaveTextContent("Deploy finished");
  });

  it("collapses the expanded state with Escape", async () => {
    const user = userEvent.setup();
    render(<DynamicIslandNav items={navItems} defaultState="expanded" />);

    const link = screen.getByRole("link", { name: /Overview/ });
    link.focus();
    await user.keyboard("{Escape}");

    expect(
      screen.getByRole("button", { name: /Open navigation/ })
    ).toBeInTheDocument();
  });
});

describe("SlidingTabs", () => {
  it("selects tabs by click and keyboard with roving focus", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <SlidingTabs
        aria-label="Project sections"
        defaultValue="overview"
        onValueChange={onValueChange}
        items={[
          { value: "overview", label: "Overview" },
          { value: "deployments", label: "Deployments" },
          { value: "usage", label: "Usage" },
        ]}
      />
    );

    const overview = screen.getByRole("tab", { name: "Overview" });
    expect(overview).toHaveAttribute("aria-selected", "true");
    expect(overview).toHaveAttribute("tabindex", "0");

    await user.click(screen.getByRole("tab", { name: "Usage" }));
    expect(onValueChange).toHaveBeenLastCalledWith("usage");
    expect(screen.getByRole("tab", { name: "Usage" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    screen.getByRole("tab", { name: "Usage" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
  });

  it("preserves caller keyboard and pointer handlers", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    const onPointerLeave = vi.fn();
    render(
      <SlidingTabs
        onKeyDown={onKeyDown}
        onPointerLeave={onPointerLeave}
        defaultValue="overview"
        items={[
          { value: "overview", label: "Overview" },
          { value: "usage", label: "Usage" },
        ]}
      />
    );

    const overview = screen.getByRole("tab", { name: "Overview" });
    overview.focus();
    await user.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "Usage" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    await user.hover(overview);
    await user.unhover(overview);
    expect(onPointerLeave).toHaveBeenCalled();
  });
});

describe("Dock", () => {
  it("renders active state and calls onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <Dock
        items={[
          { id: "inbox", label: "Inbox", icon: Bell },
          { id: "editor", label: "Editor", icon: FileText },
        ]}
        activeId="editor"
        onSelect={onSelect}
      />
    );

    expect(screen.getByRole("button", { name: "Editor" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    await user.click(screen.getByRole("button", { name: "Inbox" }));
    expect(onSelect).toHaveBeenCalledWith("inbox");
  });
});

describe("BottomTabBar", () => {
  it("selects tabs by click and arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <BottomTabBar
        label="Shop navigation"
        defaultValue="home"
        onValueChange={onValueChange}
        items={[
          { id: "home", label: "Home", icon: Home },
          { id: "orders", label: "Orders", icon: Package },
          { id: "inbox", label: "Inbox", icon: Bell, badge: 3 },
          { id: "account", label: "Account", icon: User },
        ]}
      />
    );

    expect(screen.getByRole("navigation", { name: "Shop navigation" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Inbox/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Orders/ }));
    expect(onValueChange).toHaveBeenLastCalledWith("orders");

    screen.getByRole("button", { name: /Orders/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("inbox");
  });

  it("preserves caller keyboard handlers", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <BottomTabBar
        onKeyDown={onKeyDown}
        defaultValue="home"
        items={[
          { id: "home", label: "Home", icon: Home },
          { id: "orders", label: "Orders", icon: Package },
        ]}
      />
    );

    screen.getByRole("button", { name: /Home/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Orders/ })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });
});

describe("ExpandingSidebarRail", () => {
  it("pins open and exposes the expanded state", async () => {
    const user = userEvent.setup();
    const onMouseEnter = vi.fn();

    render(
      <ExpandingSidebarRail
        heading="Aperture"
        activeId="overview"
        onMouseEnter={onMouseEnter}
        items={[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          {
            id: "deployments",
            label: "Deployments",
            icon: Rocket,
            children: [{ id: "production", label: "Production" }],
          },
          { id: "settings", label: "Settings", icon: Settings },
        ]}
      />
    );

    const aside = screen.getByRole("complementary", { name: "Sidebar" });
    const pin = screen.getByRole("button", { name: "Pin sidebar open" });
    expect(pin).toHaveAttribute("aria-expanded", "false");

    fireEvent.mouseEnter(aside);
    expect(onMouseEnter).toHaveBeenCalled();
    expect(pin).toHaveAttribute("aria-expanded", "false");

    await waitFor(() =>
      expect(pin).toHaveAttribute("aria-expanded", "true")
    );

    await user.click(pin);

    expect(
      screen.getByRole("button", { name: "Collapse sidebar" })
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("button", { name: "Deployments" })
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.mouseLeave(aside);
    expect(
      screen.getByRole("button", { name: "Collapse sidebar" })
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("button", { name: "Collapse sidebar" })
    );
    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("merges caller focus and blur handlers", () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(
      <ExpandingSidebarRail
        heading="Aperture"
        activeId="overview"
        onFocus={onFocus}
        onBlur={onBlur}
        items={[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
        ]}
      />
    );

    const item = screen.getByRole("button", { name: "Overview" });
    act(() => item.focus());
    expect(onFocus).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "true");

    act(() => item.blur());
    expect(onBlur).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("collapses a focus-expanded rail with Escape without reopening", async () => {
    render(
      <ExpandingSidebarRail
        heading="Aperture"
        activeId="overview"
        items={[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "settings", label: "Settings", icon: Settings },
        ]}
      />
    );

    const item = screen.getByRole("button", { name: "Overview" });
    act(() => item.focus());
    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(item, { key: "Escape" });

    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("complementary", { name: "Sidebar" })
    ).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "Pin sidebar open" })
    ).toHaveAttribute("aria-expanded", "false");
  });
});

describe("FullscreenMenu", () => {
  it("opens a modal dialog and restores focus on Escape", async () => {
    const user = userEvent.setup();
    render(<FullscreenMenu items={navItems} />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Site menu" });
    expect(dialog).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Open menu" })
      ).toHaveAttribute("aria-expanded", "false")
    );
  });

  it("keeps the overlay mounted and scroll locked through its exit", async () => {
    const user = userEvent.setup();
    render(<FullscreenMenu items={navItems} />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    await user.click(trigger);
    await screen.findByRole("dialog", { name: "Site menu" });
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("dialog", { name: "Site menu" })
    ).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    await waitFor(
      () =>
        expect(
          screen.queryByRole("dialog", { name: "Site menu" })
        ).not.toBeInTheDocument(),
      { timeout: 1500 }
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
  });
});

describe("TocScrollSpy", () => {
  it("marks the active heading and scrolls on click", async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    render(
      <>
        <h2 id="overview">Overview</h2>
        <h2 id="usage">Usage</h2>
        <TocScrollSpy
          headings={[
            { id: "overview", label: "Overview", level: 2 },
            { id: "usage", label: "Usage", level: 2 },
          ]}
        />
      </>
    );

    const link = screen.getByRole("link", { name: "Usage" });
    await user.click(link);

    expect(link).toHaveAttribute("aria-current", "location");
    expect(scrollIntoView).toHaveBeenCalled();
  });
});
