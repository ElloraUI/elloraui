import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Separator } from "../src/components/separator";

describe("Separator", () => {
  it("is decorative by default", () => {
    const { container } = render(<Separator />);
    const separator = container.firstElementChild;

    expect(separator).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("exposes a semantic separator when requested", () => {
    render(<Separator decorative={false} />);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("supports vertical orientation", () => {
    const { container } = render(<Separator orientation="vertical" />);
    expect(container.firstElementChild?.className).toContain("w-px");
  });
});
