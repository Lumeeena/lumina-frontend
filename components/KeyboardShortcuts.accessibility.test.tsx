// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { setLocale } from "@/lib/i18n";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import KeyboardShortcuts from "./KeyboardShortcuts";

afterEach(() => {
  cleanup();
  setLocale("en");
  push.mockClear();
  window.localStorage.clear();
});

describe("KeyboardShortcuts accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<KeyboardShortcuts />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes accessibility scan with dialog open", async () => {
    render(<KeyboardShortcuts />);
    fireEvent.click(screen.getByRole("button", { name: /keyboard shortcuts/i }));
    const { container } = document.documentElement;
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("trigger button has accessible name", () => {
    render(<KeyboardShortcuts />);
    const button = screen.getByRole("button", { name: /keyboard shortcuts/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("checkbox is keyboard accessible and labeled", async () => {
    render(<KeyboardShortcuts />);
    const user = userEvent.setup();

    // Open dialog
    fireEvent.click(screen.getByRole("button", { name: /keyboard shortcuts/i }));

    const checkbox = screen.getByRole("checkbox");
    checkbox.focus();
    expect(checkbox).toHaveFocus();

    // Should be associated with label text
    expect(screen.getByLabelText(/enable keyboard shortcuts/i)).toBeTruthy();
  });

  it("keyboard navigation works in the dialog", async () => {
    render(<KeyboardShortcuts />);
    fireEvent.keyDown(window, { key: "?" });

    const dialog = screen.getByRole("dialog", { name: /keyboard shortcuts/i });
    expect(dialog).toBeInTheDocument();

    // Escape should close
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("focus returns to trigger button after closing dialog", async () => {
    render(<KeyboardShortcuts />);
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /keyboard shortcuts/i });
    button.focus();

    fireEvent.keyDown(window, { key: "?" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.activeElement).toBe(button);
  });

  it("definition list has proper semantic structure", () => {
    render(<KeyboardShortcuts />);
    fireEvent.click(screen.getByRole("button", { name: /keyboard shortcuts/i }));

    const dl = document.querySelector("dl");
    expect(dl).toBeInTheDocument();
    expect(dl?.querySelectorAll("dt").length).toBeGreaterThan(0);
    expect(dl?.querySelectorAll("dd").length).toBeGreaterThan(0);
  });

  it("toggle checkbox maintains keyboard focus and state", async () => {
    render(<KeyboardShortcuts />);
    const user = userEvent.setup();

    fireEvent.click(screen.getByRole("button", { name: /keyboard shortcuts/i }));

    const checkbox = screen.getByRole("checkbox");
    const initialState = checkbox.checked;

    checkbox.focus();
    await user.keyboard("{Space}");

    expect(checkbox.checked).toBe(!initialState);
    expect(checkbox).toHaveFocus();
  });
});
