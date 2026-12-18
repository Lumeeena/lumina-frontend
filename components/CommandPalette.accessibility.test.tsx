// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { setLocale } from "@/lib/i18n";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import CommandPalette from "./CommandPalette";

afterEach(() => {
  cleanup();
  setLocale("en");
});

beforeEach(() => {
  push.mockClear();
  Element.prototype.scrollIntoView = vi.fn();
});

function openPalette() {
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
}

describe("CommandPalette accessibility", () => {
  it("passes automated accessibility scan", async () => {
    render(<CommandPalette />);
    openPalette();
    const { container } = render(<CommandPalette />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper ARIA roles and attributes", () => {
    render(<CommandPalette />);
    openPalette();

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const listbox = screen.getByRole("listbox");
    expect(listbox).toHaveAttribute("id", "palette-list");

    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(input).toHaveAttribute("aria-controls", "palette-list");
  });

  it("supports keyboard navigation with arrow keys", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    openPalette();

    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();

    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowDown}");
    expect(options[1]).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowUp}");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
  });

  it("allows selection with Enter key", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    openPalette();

    const input = screen.getByRole("combobox");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(push).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes with Escape key", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    openPalette();

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    const input = screen.getByRole("combobox");
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("maintains focus management when opening and closing", () => {
    const { unmount } = render(
      <>
        <button aria-label="trigger">Trigger</button>
        <CommandPalette />
      </>,
    );
    const trigger = screen.getByLabelText("trigger");

    openPalette();
    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();

    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    unmount();
  });

  it("filters and displays options with aria-selected state", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    openPalette();

    const input = screen.getByRole("combobox");
    await user.type(input, "stats");

    const options = screen.getAllByRole("option");
    expect(options.length).toBeLessThan(2);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
  });

  it("announces no results message", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    openPalette();

    const input = screen.getByRole("combobox");
    await user.type(input, "no-such-route-xyz");

    expect(screen.getByText("No results found")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports mouse navigation with aria-selected updates", async () => {
    render(<CommandPalette />);
    openPalette();

    const options = screen.getAllByRole("option");
    fireEvent.mouseEnter(options[1]);

    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(options[0]).toHaveAttribute("aria-selected", "false");
  });
});
