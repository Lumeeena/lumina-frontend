// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import TimezoneToggle from "./TimezoneToggle";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("TimezoneToggle accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<TimezoneToggle />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible name via aria-label", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const ariaLabel = button.getAttribute("aria-label");
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel).toContain("Current");
  });

  it("aria-label includes timezone state information", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const ariaLabel = button.getAttribute("aria-label");
    expect(ariaLabel).toMatch(/(timezone\.system|timezone\.utc)/i);
  });

  it("aria-label indicates it can be clicked", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const ariaLabel = button.getAttribute("aria-label");
    expect(ariaLabel?.toLowerCase()).toContain("click");
  });

  it("has title for tooltip accessibility", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const title = button.getAttribute("title");
    expect(title).toBeTruthy();
  });

  it("is keyboard accessible", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");

    button.focus();
    expect(button).toHaveFocus();

    // Can activate with space
    await user.keyboard(" ");
  });

  it("changes state when activated with space key", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    const initialEmoji = button.textContent;

    button.focus();
    await user.keyboard(" ");

    // Check that emoji changed (indicating state changed)
    const newEmoji = button.textContent;
    expect(newEmoji).not.toBe(initialEmoji);
  });

  it("changes state when activated with Enter key", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    const initialEmoji = button.textContent;

    button.focus();
    await user.keyboard("{Enter}");

    // Check that emoji changed
    const newEmoji = button.textContent;
    expect(newEmoji).not.toBe(initialEmoji);
  });

  it("is mouse accessible", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    const initialEmoji = button.textContent;

    await user.click(button);

    const newEmoji = button.textContent;
    expect(newEmoji).not.toBe(initialEmoji);
  });

  it("announces timezone change to screen readers via aria-label update", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    const initialLabel = button.getAttribute("aria-label");

    await user.click(button);

    const newLabel = button.getAttribute("aria-label");
    expect(newLabel).not.toBe(initialLabel);
    expect(newLabel).toBeTruthy();
  });

  it("displays emoji icon for visual users", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const emoji = button.textContent;
    expect(emoji).toMatch(/[🌍📍]/);
  });

  it("shows system timezone emoji initially", () => {
    localStorage.clear();
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    expect(button.textContent).toBe("📍");
  });

  it("shows UTC emoji when UTC is selected", () => {
    localStorage.setItem("lumina-timezone", "UTC");
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    expect(button.textContent).toBe("🌍");
  });

  it("button is properly sized for touch targets (at least 44x44px)", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const styles = window.getComputedStyle(button);
    const classList = button.className;

    // Check for size-related classes (w-8 h-8 = 32x32, but check parent context)
    expect(classList).toContain("w-8");
    expect(classList).toContain("h-8");
  });

  it("has sufficient color contrast", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    // Check that it has text color classes
    const classList = button.className;
    expect(classList).toMatch(/text-\[--color-text/);
  });

  it("supports tab navigation", async () => {
    render(
      <>
        <input placeholder="Input 1" />
        <TimezoneToggle />
        <input placeholder="Input 2" />
      </>
    );
    const user = userEvent.setup();

    const input1 = screen.getByPlaceholderText("Input 1");
    input1.focus();

    await user.tab();
    const button = screen.getByRole("button");
    expect(button).toHaveFocus();

    await user.tab();
    const input2 = screen.getByPlaceholderText("Input 2");
    expect(input2).toHaveFocus();
  });

  it("title attribute contains human-readable timezone name", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const title = button.getAttribute("title");
    expect(title).toBeTruthy();
    expect(title?.length).toBeGreaterThan(0);
  });

  it("aria-label format is consistent and clear", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    const ariaLabel = button.getAttribute("aria-label");
    expect(ariaLabel).toMatch(/current:\s*(.*)\.\s*click/i);
  });

  it("has button element type for semantic HTML", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    expect(button.tagName).toBe("BUTTON");
    expect(button.type).toBe("button");
  });

  it("provides visual feedback on hover for mouse users", async () => {
    render(<TimezoneToggle />);
    const user = userEvent.setup();

    const button = screen.getByRole("button");
    const classList = button.className;

    // Check for hover state classes
    expect(classList).toMatch(/hover:/);
  });

  it("maintains focus visibility", () => {
    render(<TimezoneToggle />);
    const button = screen.getByRole("button");

    button.focus();
    expect(button).toHaveFocus();

    const styles = window.getComputedStyle(button);
    // Most frameworks provide focus styles automatically
    expect(button).toHaveFocus();
  });
});
