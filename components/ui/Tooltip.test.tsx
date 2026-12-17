// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Tooltip, type TooltipPlacement } from "./Tooltip";

afterEach(cleanup);

describe("Tooltip", () => {
  it("renders trigger element", () => {
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    expect(screen.getByRole("button", { name: "Hover me" })).toBeTruthy();
  });

  it("shows tooltip on hover", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toBeTruthy();
      expect(screen.getByText("Help text")).toBeTruthy();
    });
  });

  it("hides tooltip on mouse leave", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    await user.unhover(button);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("shows tooltip on focus", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Focus me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Focus me" });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toBeTruthy();
      expect(screen.getByText("Help text")).toBeTruthy();
    });
  });

  it("hides tooltip on blur", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Focus me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Focus me" });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    button.blur();

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("respects delay prop", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text" delay={500}>
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    // Should not show immediately
    expect(screen.queryByRole("tooltip")).toBeNull();

    // Should show after delay
    await waitFor(
      () => {
        expect(screen.getByRole("tooltip")).toBeTruthy();
      },
      { timeout: 600 }
    );
  });

  it("handles disabled prop", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text" disabled>
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  describe("placements", () => {
    const placements: TooltipPlacement[] = ["top", "bottom", "left", "right"];

    placements.forEach((placement) => {
      it(`renders with ${placement} placement`, async () => {
        const user = userEvent.setup();
        render(
          <Tooltip content={`${placement} tooltip`} placement={placement}>
            <button>Hover me</button>
          </Tooltip>
        );

        const button = screen.getByRole("button", { name: "Hover me" });
        await user.hover(button);

        await waitFor(() => {
          expect(screen.getByText(`${placement} tooltip`)).toBeTruthy();
        });
      });
    });
  });

  it("sets aria-describedby when visible", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });

    // Should not have aria-describedby initially
    expect(button.parentElement).not.toHaveAttribute("aria-describedby");

    await user.hover(button);

    await waitFor(() => {
      expect(button.parentElement).toHaveAttribute("aria-describedby");
    });
  });

  it("removes aria-describedby when hidden", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      expect(button.parentElement).toHaveAttribute("aria-describedby");
    });

    await user.unhover(button);

    await waitFor(() => {
      expect(button.parentElement).not.toHaveAttribute("aria-describedby");
    });
  });

  it("renders tooltip with custom class name", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Help text" className="custom-class">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      const tooltipParent = button.parentElement;
      expect(tooltipParent).toHaveClass("custom-class");
    });
  });

  it("supports complex content", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content={<strong>Bold help text</strong>}>
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Hover me" });
    await user.hover(button);

    await waitFor(() => {
      expect(screen.getByText("Bold help text")).toBeTruthy();
    });
  });
});
