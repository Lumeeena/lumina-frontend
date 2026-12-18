// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { Tooltip } from "./Tooltip";

afterEach(cleanup);

describe("Tooltip accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper aria-describedby on focus", async () => {
    render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });

    // Focus the button to trigger tooltip
    button.focus();
    expect(button).toHaveFocus();

    // Wait a bit for tooltip to appear
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Check aria-describedby is set when tooltip is visible
    const descId = button.getAttribute("aria-describedby");
    expect(descId).toBeTruthy();

    const tooltip = document.getElementById(descId!);
    expect(tooltip).toHaveAttribute("role", "tooltip");
  });

  it("tooltip has tooltip role", async () => {
    const { container } = render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });

    // Trigger tooltip visibility
    await user.hover(button);

    await new Promise((resolve) => setTimeout(resolve, 300));

    const tooltips = container.querySelectorAll('[role="tooltip"]');
    expect(tooltips.length).toBeGreaterThan(0);
    expect(tooltips[0]).toHaveTextContent("Helpful tooltip text");
  });

  it("is keyboard accessible with focus events", async () => {
    render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });

    // Focus trigger
    button.focus();
    expect(button).toHaveFocus();

    // Wait for tooltip
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Should have aria-describedby set
    expect(button.getAttribute("aria-describedby")).toBeTruthy();

    // Blur should remove aria-describedby
    button.blur();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(button.getAttribute("aria-describedby")).toBeNull();
  });

  it("hides tooltip on blur", async () => {
    const { container } = render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });

    // Focus to show
    button.focus();
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Blur to hide
    button.blur();
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Tooltip should be hidden (no aria-describedby)
    expect(button.getAttribute("aria-describedby")).toBeNull();
  });

  it("content is not visible in document flow", async () => {
    const { container } = render(
      <Tooltip content="Helpful tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });
    await user.hover(button);

    await new Promise((resolve) => setTimeout(resolve, 300));

    const tooltip = container.querySelector('[role="tooltip"]');
    expect(tooltip?.parentElement?.tagName).toBe("BODY");
  });

  it("supports disabling tooltip", async () => {
    render(
      <Tooltip content="Helpful tooltip text" disabled={true}>
        <button>Hover me</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /hover me/i });

    // Try to focus and hover
    button.focus();
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Should not have aria-describedby when disabled
    expect(button.getAttribute("aria-describedby")).toBeNull();
  });

  it("announces tooltip content to screen readers", async () => {
    const { container } = render(
      <Tooltip content="Click to continue">
        <button>Next step</button>
      </Tooltip>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /next step/i });

    button.focus();
    await new Promise((resolve) => setTimeout(resolve, 300));

    const tooltip = container.querySelector('[role="tooltip"]');
    expect(tooltip?.textContent).toBe("Click to continue");
  });
});
