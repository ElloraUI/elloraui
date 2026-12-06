import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../src/components/tabs";

function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project views">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">Overview panel</TabsContent>
      <TabsContent value="activity">Activity panel</TabsContent>
      <TabsContent value="settings">Settings panel</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders the default tab and its panel", () => {
    render(<Example />);

    expect(
      screen.getByRole("tab", { name: "Overview" })
    ).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Overview panel");
    expect(screen.queryByText("Activity panel")).not.toBeInTheDocument();
  });

  it("switches tabs on click", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole("tab", { name: "Activity" }));

    expect(
      screen.getByRole("tab", { name: "Activity" })
    ).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Activity panel");
  });

  it("moves selection with arrow keys and roving focus", async () => {
    const user = userEvent.setup();
    render(<Example />);

    const overview = screen.getByRole("tab", { name: "Overview" });
    overview.focus();

    await user.keyboard("{ArrowRight}");

    const activity = screen.getByRole("tab", { name: "Activity" });
    expect(activity).toHaveAttribute("aria-selected", "true");
    expect(activity).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Activity panel");
  });

  it("wraps to the last tab with End and the first with Home", async () => {
    const user = userEvent.setup();
    render(<Example />);

    const overview = screen.getByRole("tab", { name: "Overview" });
    overview.focus();

    await user.keyboard("{End}");
    expect(
      screen.getByRole("tab", { name: "Settings" })
    ).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Home}");
    expect(
      screen.getByRole("tab", { name: "Overview" })
    ).toHaveAttribute("aria-selected", "true");
  });

  it("wires aria-controls and aria-labelledby", () => {
    render(<Example />);

    const tab = screen.getByRole("tab", { name: "Overview" });
    const panel = screen.getByRole("tabpanel");

    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
  });
});
