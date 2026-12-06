import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "../src/components/badge";

describe("Badge", () => {
  it("renders its label", () => {
    render(<Badge>Production</Badge>);
    expect(screen.getByText("Production")).toBeInTheDocument();
  });

  it("renders a decorative dot", () => {
    const { container } = render(
      <Badge dot variant="soft">
        Ready
      </Badge>
    );

    const dot = container.querySelector("span[aria-hidden='true']");
    expect(dot).toBeInTheDocument();
  });

  it("applies the solid treatment", () => {
    render(<Badge variant="solid">Live</Badge>);
    expect(screen.getByText("Live").className).toContain("bg-accent");
  });

  it("passes native attributes through", () => {
    render(
      <Badge data-testid="badge" title="Release status">
        v0.1.0
      </Badge>
    );

    expect(screen.getByTestId("badge")).toHaveAttribute(
      "title",
      "Release status"
    );
  });
});
