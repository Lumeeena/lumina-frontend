// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockSetTheme = vi.fn();

vi.mock("@/lib/useTheme", () => ({
  useTheme: () => ({ theme: "system", setTheme: mockSetTheme }),
}));

vi.mock("@/lib/i18n", () => ({
  t: (key: string) => key,
}));

import ThemeToggle from "./ThemeToggle";

afterEach(() => {
  cleanup();
  mockSetTheme.mockReset();
});

describe("ThemeToggle", () => {
  it("renders a button", () => {
    render(<ThemeToggle />);
    expect(screen.getByRole("button")).toBeTruthy();
  });

  it("calls setTheme when clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button"));
    expect(mockSetTheme).toHaveBeenCalledTimes(1);
  });
});
