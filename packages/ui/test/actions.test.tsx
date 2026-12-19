import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AsyncButton,
  CopyButton,
  HoldToConfirmButton,
  MagneticButton,
  ReactionButton,
  ShimmerBorderButton,
  SlideToConfirm,
  SpeedDialFab,
  SplitButton,
} from "../src";
import { Rocket, Settings } from "lucide-react";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("MagneticButton", () => {
  it("renders a button and calls onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<MagneticButton onClick={onClick}>Deploy changes</MagneticButton>);

    const button = screen.getByRole("button", { name: "Deploy changes" });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("ShimmerBorderButton", () => {
  it("renders and activates", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <ShimmerBorderButton onClick={onClick}>Generate report</ShimmerBorderButton>
    );

    await user.click(screen.getByRole("button", { name: "Generate report" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("HoldToConfirmButton", () => {
  it("confirms after a keyboard hold", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();

    render(
      <HoldToConfirmButton
        duration={1500}
        label="Hold to delete project"
        onConfirm={onConfirm}
      />
    );

    const button = screen.getByRole("button", {
      name: /Hold to delete project/,
    });
    fireEvent.keyDown(button, { key: " " });
    expect(screen.getByText("Keep holding to confirm")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Deleted");
  });

  it("reverses and cancels when released early", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();

    render(
      <HoldToConfirmButton
        duration={1500}
        label="Hold to delete project"
        onConfirm={onConfirm}
      />
    );

    const button = screen.getByRole("button", {
      name: /Hold to delete project/,
    });
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyUp(button, { key: " " });

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("supports pointer holds and preserves caller handlers", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    const onPointerDown = vi.fn();
    const onPointerUp = vi.fn();
    const onKeyDown = vi.fn();
    const onKeyUp = vi.fn();

    render(
      <HoldToConfirmButton
        duration={1500}
        label="Hold to delete project"
        onConfirm={onConfirm}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
      />
    );

    const button = screen.getByRole("button", {
      name: /Hold to delete project/,
    });
    fireEvent.pointerDown(button, { button: 0, pointerId: 1 });
    expect(onPointerDown).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(button, { pointerId: 1 });
    expect(onPointerUp).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.keyDown(button, { key: "Enter" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });
});

describe("SlideToConfirm", () => {
  it("confirms from the keyboard", () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} />);

    const slider = screen.getByRole("slider", { name: "Slide to deploy" });
    fireEvent.keyDown(slider, { key: "End" });
    fireEvent.keyDown(slider, { key: "Enter" });

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(slider).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("AsyncButton", () => {
  it("cross-fades through loading and success", async () => {
    const user = userEvent.setup();
    let resolveRequest: (() => void) | undefined;
    const request = new Promise<void>((resolve) => {
      resolveRequest = resolve;
    });

    render(
      <AsyncButton
        loadingLabel="Saving…"
        successLabel="Saved"
        onClick={() => request}
      >
        Save changes
      </AsyncButton>
    );

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.getByRole("button", { name: /Saving/ })).toHaveAttribute(
      "aria-busy",
      "true"
    );

    act(() => resolveRequest?.());

    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Saved/ })).toBeInTheDocument()
    );
  });

  it("prevents a second submit while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn(() => new Promise<void>(() => {}));

    render(<AsyncButton onClick={onClick}>Save changes</AsyncButton>);

    const button = screen.getByRole("button", { name: "Save changes" });
    await user.click(button);
    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("CopyButton", () => {
  it("copies and swaps the label", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<CopyButton value="pnpm add @elloraui/ui" />);

    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("pnpm add @elloraui/ui");
    expect(
      screen.getByRole("button", { name: "Copied" })
    ).toBeInTheDocument();
  });
});

describe("SplitButton", () => {
  it("opens the menu and selects an item", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <SplitButton
        menuItems={[
          { label: "Deploy to staging", icon: Rocket, onSelect },
          { label: "Delete deployment", icon: Settings, danger: true },
        ]}
      >
        Deploy
      </SplitButton>
    );

    await user.click(screen.getByRole("button", { name: "More options" }));

    const item = await screen.findByRole("menuitem", {
      name: /Deploy to staging/,
    });
    await user.click(item);

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("SpeedDialFab", () => {
  it("opens the action menu and runs an action", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <SpeedDialFab
        fixed={false}
        label="Project actions"
        actions={[
          { id: "deploy", label: "New deployment", icon: Rocket, onClick },
        ]}
      />
    );

    const fab = screen.getByRole("button", { name: "Project actions" });
    expect(fab).toHaveAttribute("aria-expanded", "false");

    await user.click(fab);
    expect(fab).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("menuitem", { name: "New deployment" })
    );
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(fab).toHaveAttribute("aria-expanded", "false");
  });

  it("closes with Escape and returns focus to the FAB", async () => {
    const user = userEvent.setup();
    render(
      <SpeedDialFab
        fixed={false}
        label="Project actions"
        actions={[
          { id: "deploy", label: "New deployment", icon: Rocket },
        ]}
      />
    );

    const fab = screen.getByRole("button", { name: "Project actions" });
    await user.click(fab);
    await user.keyboard("{Escape}");

    expect(fab).toHaveAttribute("aria-expanded", "false");
    expect(fab).toHaveFocus();
  });

  it("orients arc actions relative to the chosen corner", async () => {
    const user = userEvent.setup();
    const parse = (name: string) => {
      const item = screen.getByRole("menuitem", { name });
      const transform = item.parentElement?.style.transform ?? "";
      const match = transform.match(
        /translate\((-?[\d.e+-]+)px,\s*(-?[\d.e+-]+)px\)/
      );
      if (!match) throw new Error(`unexpected transform: ${transform}`);
      return { x: Number(match[1]), y: Number(match[2]) };
    };

    const { unmount } = render(
      <SpeedDialFab
        fixed={false}
        position="top-left"
        direction="arc"
        label="Top left actions"
        actions={[
          { id: "a", label: "First action", icon: Rocket },
          { id: "b", label: "Second action", icon: Settings },
          { id: "c", label: "Third action", icon: Rocket },
        ]}
      />
    );
    await user.click(screen.getByRole("button", { name: "Top left actions" }));
    const topLeft = [
      parse("First action"),
      parse("Second action"),
      parse("Third action"),
    ];
    expect(topLeft.every(({ x, y }) => x >= -1e-6 && y >= -1e-6)).toBe(true);
    expect(topLeft.some(({ x }) => x > 0)).toBe(true);
    expect(topLeft.some(({ y }) => y > 0)).toBe(true);
    unmount();

    render(
      <SpeedDialFab
        fixed={false}
        position="bottom-right"
        direction="arc"
        label="Bottom right actions"
        actions={[
          { id: "a", label: "First action", icon: Rocket },
          { id: "b", label: "Second action", icon: Settings },
          { id: "c", label: "Third action", icon: Rocket },
        ]}
      />
    );
    await user.click(
      screen.getByRole("button", { name: "Bottom right actions" })
    );
    const bottomRight = [
      parse("First action"),
      parse("Second action"),
      parse("Third action"),
    ];
    expect(bottomRight.every(({ x, y }) => x <= 1e-6 && y <= 1e-6)).toBe(true);
    expect(bottomRight.some(({ x }) => x < 0)).toBe(true);
    expect(bottomRight.some(({ y }) => y < 0)).toBe(true);
  });
});

describe("ReactionButton", () => {
  it("toggles optimistically and updates the count", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ReactionButton count={128} onChange={onChange} label="Like" />
    );

    const button = screen.getByRole("button", { name: "Like, 128" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("aria-label", "Like, 129");
    expect(onChange).toHaveBeenCalledWith({ active: true, count: 129 });

    await user.click(button);
    expect(onChange).toHaveBeenLastCalledWith({ active: false, count: 128 });
  });

  it("preserves a caller onClick handler", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ReactionButton count={10} onClick={onClick} />);

    const button = screen.getByRole("button", { name: "Like, 10" });
    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("aria-label", "Like, 11");
  });
});
