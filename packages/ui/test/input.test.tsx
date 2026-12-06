import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Input } from "../src/components/input";

describe("Input", () => {
  it("wires a visible label to the field", async () => {
    const user = userEvent.setup();

    render(
      <div>
        <label htmlFor="email">Email</label>
        <Input id="email" type="email" />
      </div>
    );

    const input = screen.getByLabelText("Email");
    await user.type(input, "you@company.com");

    expect(input).toHaveValue("you@company.com");
  });

  it("passes native attributes through", () => {
    render(
      <Input
        aria-label="Search"
        name="query"
        placeholder="Search…"
        autoComplete="off"
      />
    );

    const input = screen.getByRole("textbox", { name: "Search" });
    expect(input).toHaveAttribute("name", "query");
    expect(input).toHaveAttribute("placeholder", "Search…");
    expect(input).toHaveAttribute("autocomplete", "off");
  });

  it("renders decorative icon slots", () => {
    render(
      <Input
        aria-label="Search"
        leadingIcon={<svg data-testid="leading" />}
        trailingIcon={<svg data-testid="trailing" />}
      />
    );

    expect(screen.getByTestId("leading")).toBeInTheDocument();
    expect(screen.getByTestId("trailing")).toBeInTheDocument();
    expect(screen.getByTestId("leading").parentElement).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("infers aria-invalid from the invalid prop", () => {
    render(<Input aria-label="Email" invalid />);

    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("respects an explicit aria-invalid override", () => {
    render(<Input aria-label="Email" invalid aria-invalid={false} />);

    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "aria-invalid",
      "false"
    );
  });

  it("calls onChange for every keystroke", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Input aria-label="Name" onChange={onChange} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Ada");

    expect(onChange).toHaveBeenCalledTimes(3);
  });
});
