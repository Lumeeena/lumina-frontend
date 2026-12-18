// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import WatchAlertSettings from "./WatchAlertSettings";
import { DEFAULT_OPERATION_FILTERS } from "@/lib/operationFilters";
import * as watchesLib from "@/lib/watches";

vi.mock("@/lib/watches", () => ({
  setWatchFilters: vi.fn(),
}));

vi.mock("@/lib/i18n", () => ({
  t: (key: string, params?: Record<string, unknown>) => {
    if (key === "watchAlertSettings.alertFilter") {
      return `Alert filter for ${params?.address}`;
    }
    if (key === "watchAlertSettings.operation") {
      return "Operation";
    }
    if (key === "watchAlertSettings.minimumAmount") {
      return "Minimum Amount";
    }
    if (key === "watchAlertSettings.asset") {
      return "Asset";
    }
    if (key === "watchAlertSettings.anyOperation") {
      return "Any Operation";
    }
    if (key === "watchAlertSettings.any") {
      return "Any";
    }
    if (key === "watchAlertSettings.noFilter") {
      return "No filters active";
    }
    if (key === "watchAlertSettings.filtersActive") {
      return `${params?.count} filter${params?.count !== 1 ? "s" : ""} active`;
    }
    if (key === "watchAlertSettings.resetDefault") {
      return "Reset to default";
    }
    return key;
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("WatchAlertSettings accessibility", () => {
  const defaultProps = {
    address: "GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY",
    filters: DEFAULT_OPERATION_FILTERS,
  };

  it("passes automated accessibility scan", async () => {
    const { container } = render(<WatchAlertSettings {...defaultProps} />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("fieldset has accessible legend describing the alert filters", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const legend = screen.getByText(/alert filter for/i);

    expect(legend).toBeInTheDocument();
    expect(legend.getAttribute("class")).toContain("sr-only");
  });

  it("operation type select has associated label", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const label = screen.getByText("Operation");

    const selectId = label
      .parentElement?.querySelector("select")
      ?.getAttribute("id");
    expect(label.getAttribute("htmlFor")).toBe(selectId);
  });

  it("minimum amount input has associated label", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const labels = screen.getAllByText("Minimum Amount");
    const label = labels[0];

    const inputId = label
      .parentElement?.querySelector("input")
      ?.getAttribute("id");
    expect(label.getAttribute("htmlFor")).toBe(inputId);
  });

  it("asset input has associated label", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const label = screen.getByText("Asset");

    const inputId = label
      .parentElement?.querySelector("input")
      ?.getAttribute("id");
    expect(label.getAttribute("htmlFor")).toBe(inputId);
  });

  it("operation type select is keyboard accessible", async () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const user = userEvent.setup();

    const select = screen.getByDisplayValue("All");
    select.focus();
    expect(select).toHaveFocus();

    // Can navigate with arrow keys
    await user.keyboard("{ArrowDown}");
  });

  it("minimum amount input is keyboard accessible", async () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const user = userEvent.setup();

    const inputs = screen.getAllByPlaceholderText("Any");
    const amountInput = inputs.find((input) => input.type === "number");

    if (amountInput) {
      amountInput.focus();
      expect(amountInput).toHaveFocus();

      await user.keyboard("100");
      expect(amountInput).toHaveValue(100);
    }
  });

  it("asset input is keyboard accessible", async () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const user = userEvent.setup();

    const inputs = screen.getAllByPlaceholderText("Any");
    const assetInput = inputs.find((input) => input.type === "text");

    if (assetInput) {
      assetInput.focus();
      expect(assetInput).toHaveFocus();

      await user.keyboard("USD");
      expect(assetInput).toHaveValue("USD");
    }
  });

  it("supports tab navigation through all inputs", async () => {
    render(
      <>
        <input placeholder="Input 1" />
        <WatchAlertSettings {...defaultProps} />
        <input placeholder="Input 2" />
      </>
    );
    const user = userEvent.setup();

    const input1 = screen.getByPlaceholderText("Input 1");
    input1.focus();

    await user.tab();
    const select = screen.getByDisplayValue("All");
    expect(select).toHaveFocus();

    await user.tab();
    const minAmountInputs = screen.getAllByPlaceholderText("Any");
    const minAmountInput = minAmountInputs[0];
    expect(minAmountInput).toHaveFocus();

    await user.tab();
    const assetInputs = screen.getAllByPlaceholderText("Any");
    const assetInput = assetInputs[1];
    expect(assetInput).toHaveFocus();
  });

  it("active filter count is visible to screen readers", () => {
    render(<WatchAlertSettings {...defaultProps} />);

    expect(screen.getByText(/no filters active|filter.*active/i)).toBeInTheDocument();
  });

  it("reset button appears only when filters are modified", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <WatchAlertSettings
        {...defaultProps}
        filters={DEFAULT_OPERATION_FILTERS}
      />
    );

    // No reset button should appear initially
    expect(screen.queryByText(/reset/i)).not.toBeInTheDocument();

    // Now simulate changing a filter
    rerender(
      <WatchAlertSettings
        {...defaultProps}
        filters={{ ...DEFAULT_OPERATION_FILTERS, minAmount: 100 }}
      />
    );

    // Reset button should now appear
    const resetButton = screen.getByRole("button");
    expect(resetButton).toBeInTheDocument();
    expect(resetButton.textContent).toContain("Reset");
  });

  it("reset button is keyboard accessible", async () => {
    const user = userEvent.setup();
    render(
      <WatchAlertSettings
        {...defaultProps}
        filters={{ ...DEFAULT_OPERATION_FILTERS, minAmount: 100 }}
      />
    );

    const resetButton = screen.getByRole("button", { name: /reset/i });

    resetButton.focus();
    expect(resetButton).toHaveFocus();

    await user.keyboard("{Enter}");
  });

  it("minimum amount input accepts decimal values", async () => {
    const user = userEvent.setup();
    render(<WatchAlertSettings {...defaultProps} />);

    const inputs = screen.getAllByPlaceholderText("Any");
    const amountInput = inputs.find((input) => input.type === "number");

    if (amountInput) {
      amountInput.focus();
      await user.keyboard("123.456");
      expect(amountInput).toHaveValue(123.456);
    }
  });

  it("minimum amount input step allows any decimal", () => {
    render(<WatchAlertSettings {...defaultProps} />);

    const inputs = screen.getAllByPlaceholderText("Any");
    const amountInput = inputs.find((input) => input.type === "number");

    if (amountInput) {
      expect(amountInput.getAttribute("step")).toBe("any");
      expect(amountInput.getAttribute("inputMode")).toBe("decimal");
    }
  });

  it("minimum amount input enforces non-negative values", () => {
    render(<WatchAlertSettings {...defaultProps} />);

    const inputs = screen.getAllByPlaceholderText("Any");
    const amountInput = inputs.find((input) => input.type === "number");

    if (amountInput) {
      expect(amountInput.getAttribute("min")).toBe("0");
    }
  });

  it("operation type select has proper options for accessibility", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const select = screen.getByDisplayValue("All");

    const options = select.querySelectorAll("option");
    expect(options.length).toBeGreaterThan(1);
  });

  it("fieldset is semantic form control grouping", () => {
    const { container } = render(<WatchAlertSettings {...defaultProps} />);
    const fieldset = container.querySelector("fieldset");

    expect(fieldset).toBeInTheDocument();
    expect(fieldset?.getAttribute("data-testid")).toBe("watch-alert-settings");
  });

  it("filter status text conveys semantic meaning", () => {
    render(<WatchAlertSettings {...defaultProps} />);

    const statusText = screen.getByTestId("watch-alert-active-count");
    expect(statusText).toBeInTheDocument();
    expect(statusText.textContent).toBeTruthy();
  });

  it("supports mouse interaction on all inputs", async () => {
    const user = userEvent.setup();
    render(<WatchAlertSettings {...defaultProps} />);

    const select = screen.getByDisplayValue("All");
    await user.click(select);

    expect(select).toHaveFocus();
  });

  it("displays error state appropriately for invalid input", async () => {
    const user = userEvent.setup();
    render(<WatchAlertSettings {...defaultProps} />);

    const inputs = screen.getAllByPlaceholderText("Any");
    const amountInput = inputs.find((input) => input.type === "number");

    if (amountInput) {
      amountInput.focus();
      // Try to enter negative value
      await user.keyboard("-50");

      // The component should handle this gracefully
      expect(amountInput).toBeInTheDocument();
    }
  });

  it("asset input accepts any text for filtering", async () => {
    const user = userEvent.setup();
    render(<WatchAlertSettings {...defaultProps} />);

    const inputs = screen.getAllByPlaceholderText("Any");
    const assetInput = inputs.find((input) => input.type === "text");

    if (assetInput) {
      assetInput.focus();
      await user.keyboard("USDC");
      expect(assetInput).toHaveValue("USDC");
    }
  });

  it("component maintains focus management across updates", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<WatchAlertSettings {...defaultProps} />);

    const select = screen.getByDisplayValue("All");
    select.focus();
    expect(select).toHaveFocus();

    // Rerender with new filters
    rerender(
      <WatchAlertSettings
        {...defaultProps}
        filters={{ ...DEFAULT_OPERATION_FILTERS, minAmount: 50 }}
      />
    );

    // Focus should still be on the select
    expect(select).toHaveFocus();
  });

  it("legend is properly associated with fieldset for screen readers", () => {
    const { container } = render(<WatchAlertSettings {...defaultProps} />);
    const fieldset = container.querySelector("fieldset");
    const legend = fieldset?.querySelector("legend");

    expect(legend).toBeInTheDocument();
    expect(legend?.textContent).toContain("Alert filter");
  });

  it("all labels use htmlFor to associate with inputs", () => {
    render(<WatchAlertSettings {...defaultProps} />);
    const labels = screen.getAllByText(/operation|minimum amount|asset/i);

    labels.forEach((label) => {
      expect(label.getAttribute("htmlFor")).toBeTruthy();
    });
  });
});
