import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../src/components/accordion";

function Example({ defaultValue }: { defaultValue?: string }) {
  return (
    <Accordion type="single" defaultValue={defaultValue}>
      <AccordionItem value="first">
        <AccordionTrigger>First question</AccordionTrigger>
        <AccordionContent>First answer</AccordionContent>
      </AccordionItem>
      <AccordionItem value="second">
        <AccordionTrigger>Second question</AccordionTrigger>
        <AccordionContent>Second answer</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function getPanel(trigger: HTMLElement) {
  const panelId = trigger.getAttribute("aria-controls");
  if (!panelId) throw new Error("Trigger is missing aria-controls");
  const panel = document.getElementById(panelId);
  if (!panel) throw new Error("Could not find the panel");
  return panel;
}

describe("Accordion", () => {
  it("wires trigger ARIA to its panel", () => {
    render(<Example defaultValue="first" />);

    const trigger = screen.getByRole("button", { name: "First question" });
    const panel = getPanel(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(panel).toHaveAttribute("role", "region");
    expect(panel).toHaveAttribute("aria-labelledby", trigger.id);
    expect(panel).not.toHaveAttribute("inert");
  });

  it("keeps closed panels inert", async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="first" />);

    const first = screen.getByRole("button", { name: "First question" });
    const second = screen.getByRole("button", { name: "Second question" });

    expect(getPanel(second)).toHaveAttribute("inert");

    await user.click(second);

    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(getPanel(second)).not.toHaveAttribute("inert");
    expect(getPanel(first)).toHaveAttribute("inert");
  });

  it("opens and closes with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.tab();

    const trigger = screen.getByRole("button", { name: "First question" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(getPanel(trigger)).not.toHaveAttribute("inert");

    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(getPanel(trigger)).toHaveAttribute("inert");
  });
});
