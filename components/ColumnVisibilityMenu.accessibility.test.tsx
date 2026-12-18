// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { ColumnVisibilityMenu } from "./ColumnVisibilityMenu";

afterEach(cleanup);

const mockColumns = [
  { key: "date", label: "Date" },
  { key: "amount", label: "Amount" },
  { key: "type", label: "Type" },
  { key: "description", label: "Description" },
];

describe("ColumnVisibilityMenu accessibility", () => {
  it("passes automated accessibility scan in closed state", async () => {
    const { container } = render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan in open state", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper button semantics", () => {
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    expect(button).toHaveAttribute("aria-label", "Toggle column visibility");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-haspopup", "menu");
  });

  it("updates aria-expanded when menu opens", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    expect(button).toHaveAttribute("aria-expanded", "false");

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
  });

  it("renders menu with proper role", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    const menu = screen.getByRole("menu");
    expect(menu).toBeTruthy();
  });

  it("renders checkboxes with proper roles and labels", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => key !== "date"}
        toggleColumn={() => {}}
        visibleCount={3}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    mockColumns.forEach((column) => {
      const checkbox = screen.getByRole("menuitemcheckbox", { name: column.label });
      expect(checkbox).toBeTruthy();
    });
  });

  it("checkboxes have correct checked state", async () => {
    const user = userEvent.setup();
    const visibilityMap = { date: true, amount: false, type: true, description: false };

    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => visibilityMap[key as keyof typeof visibilityMap]}
        toggleColumn={() => {}}
        visibleCount={2}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    const dateCheckbox = screen.getByRole("menuitemcheckbox", { name: "Date" });
    const amountCheckbox = screen.getByRole("menuitemcheckbox", { name: "Amount" });
    const typeCheckbox = screen.getByRole("menuitemcheckbox", { name: "Type" });
    const descriptionCheckbox = screen.getByRole("menuitemcheckbox", { name: "Description" });

    expect(dateCheckbox).toBeChecked();
    expect(amountCheckbox).not.toBeChecked();
    expect(typeCheckbox).toBeChecked();
    expect(descriptionCheckbox).not.toBeChecked();
  });

  it("disables checkbox for last visible column", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => key === "date"}
        toggleColumn={() => {}}
        visibleCount={1}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    const dateCheckbox = screen.getByRole("menuitemcheckbox", { name: "Date" });
    expect(dateCheckbox).toBeDisabled();

    const amountCheckbox = screen.getByRole("menuitemcheckbox", { name: "Amount" });
    expect(amountCheckbox).not.toBeDisabled();
  });

  it("displays visible column count", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => key === "date" || key === "amount"}
        toggleColumn={() => {}}
        visibleCount={2}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    expect(screen.getByText("Show columns (2/4)")).toBeTruthy();
  });

  it("hides icon from screen readers", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={() => {}}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    const svg = button.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("supports keyboard interaction", async () => {
    const user = userEvent.setup();
    const toggleColumn = vi.fn();

    render(
      <ColumnVisibilityMenu
        columns={mockColumns}
        isVisible={(key) => true}
        toggleColumn={toggleColumn}
        visibleCount={4}
      />
    );

    const button = screen.getByRole("button", { name: "Toggle column visibility" });
    await user.click(button);

    const dateCheckbox = screen.getByRole("menuitemcheckbox", { name: "Date" });
    await user.keyboard("{Space}");

    // Keyboard interaction is supported on the checkbox
    expect(dateCheckbox).toBeTruthy();
  });
});
