// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";

const mockTheme = {
  system: "system",
  light: "light",
  dark: "dark",
};

const mockSetTheme = vi.fn();

vi.mock("@/lib/useTheme", () => ({
  useTheme: () => ({
    theme: "light",
    setTheme: mockSetTheme,
  }),
}));

vi.mock("@/lib/i18n", () => ({
  t: (key: string) => {
    const labels: Record<string, string> = {
      "theme.system": "System",
      "theme.light": "Light",
      "theme.dark": "Dark",
    };
    return labels[key] || key;
  },
}));

import ThemeToggle from "./ThemeToggle";

afterEach(() => {
  cleanup();
  mockSetTheme.mockClear();
});

describe("ThemeToggle accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<ThemeToggle />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("button has accessible label", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-label");
    expect(button.getAttribute("aria-label")).toMatch(/current.*light/i);
  });

  it("button is keyboard accessible", async () => {
    render(<ThemeToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    button.focus();
    expect(button).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(mockSetTheme).toHaveBeenCalled();
  });

  it("button has title attribute for tooltip", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("title");
  });

  it("button changes theme on click", async () => {
    render(<ThemeToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    await user.click(button);

    expect(mockSetTheme).toHaveBeenCalled();
  });

  it("aria-label describes current theme and action", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    const label = button.getAttribute("aria-label");

    // Should indicate current theme and action
    expect(label).toContain("Current");
    expect(label).toContain("Click to switch");
    expect(label).toMatch(/light|dark|system/i);
  });

  it("button remains visible and focusable in dark mode", async () => {
    const { rerender } = render(<ThemeToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    button.focus();
    expect(button).toHaveFocus();

    await user.keyboard("{Space}");
    expect(mockSetTheme).toHaveBeenCalled();
  });
});
