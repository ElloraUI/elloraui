import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Avatar } from "../src/components/avatar";

describe("Avatar", () => {
  it("renders a fallback with an accessible name", () => {
    const { container } = render(
      <Avatar aria-label="Ava Carter" fallback="AC" />
    );

    expect(screen.getByText("AC")).toBeInTheDocument();
    expect(container.querySelector("span[role='img']")).toHaveAttribute(
      "aria-label",
      "Ava Carter"
    );
  });

  it("renders an image with alt text", () => {
    const { container } = render(
      <Avatar src="/ava.jpg" aria-label="Ava Carter" fallback="AC" />
    );

    const image = container.querySelector("img");
    expect(image).toHaveAttribute("src", "/ava.jpg");
    expect(image).toHaveAttribute("alt", "Ava Carter");
  });

  it("falls back when the image fails", () => {
    const { container } = render(
      <Avatar src="/broken.jpg" aria-label="Ava Carter" fallback="AC" />
    );

    fireEvent.error(container.querySelector("img")!);

    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText("AC")).toBeInTheDocument();
  });

  it("renders a generic mark without a fallback", () => {
    const { container } = render(<Avatar aria-label="Unknown person" />);
    expect(container.querySelector("span[role='img']")).toBeInTheDocument();
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });
});
