import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Textarea } from "../src/components/textarea";

describe("Textarea", () => {
  it("defaults to four rows", () => {
    render(<Textarea aria-label="Notes" />);

    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute(
      "rows",
      "4"
    );
  });

  it("accepts minRows and explicit rows", () => {
    const { rerender } = render(<Textarea aria-label="Notes" minRows={6} />);

    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute(
      "rows",
      "6"
    );

    rerender(<Textarea aria-label="Notes" rows={2} minRows={6} />);
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute(
      "rows",
      "2"
    );
  });

  it("accepts multi-line input", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Notes" />);

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    await user.type(textarea, "Line one{enter}Line two");

    expect(textarea).toHaveValue("Line one\nLine two");
  });

  it("infers aria-invalid", () => {
    render(<Textarea aria-label="Notes" invalid />);

    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });
});
