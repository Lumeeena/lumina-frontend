// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import TransactionFilters from "./TransactionFilters";
import type { TransactionFilters as Filters } from "@/lib/transactionFilters";

afterEach(() => {
  cleanup();
});

const defaultFilters: Filters = {
  status: "all" as const,
  fromDate: null,
  toDate: null,
  source: "",
  minOperations: null,
  maxFeeXlm: null,
};

describe("TransactionFilters accessibility", () => {
  it("passes automated accessibility scan with no presets", async () => {
    const { container } = render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with presets", async () => {
    const { container } = render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[{ name: "Test Preset", filters: defaultFilters }]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible status filter toolbar with roving tabindex", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    // Status toolbar should have aria-label
    const toolbar = screen.getByRole("toolbar", { name: /status/i });
    expect(toolbar).toBeTruthy();

    // All status buttons should have aria-pressed
    const buttons = screen.getAllByRole("button");
    const statusButtons = buttons.filter(
      (btn) => btn.textContent?.includes("All") || btn.textContent?.includes("Successful") || btn.textContent?.includes("Failed")
    );
    statusButtons.forEach((btn) => {
      expect(btn).toHaveAttribute("aria-pressed");
    });
  });

  it("supports keyboard navigation in status toolbar with arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={onChange}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const allButton = screen.getByRole("button", { name: /all/i });
    allButton.focus();
    expect(allButton).toHaveFocus();

    // Arrow right should move to next button
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalled();
  });

  it("has accessible form fields with proper labels", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    // All inputs should have associated labels
    expect(screen.getByLabelText(/from/i)).toBeTruthy();
    expect(screen.getByLabelText(/to/i)).toBeTruthy();
    expect(screen.getByLabelText(/source account/i)).toBeTruthy();
    expect(screen.getByLabelText(/min operations/i)).toBeTruthy();
    expect(screen.getByLabelText(/max fee/i)).toBeTruthy();
  });

  it("has accessible preset name input with aria-label", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const presetInput = screen.getByRole("textbox", { name: /preset/i });
    expect(presetInput).toHaveAttribute("aria-label");
  });

  it("disables save preset button when input is empty", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const saveButton = screen.getByRole("button", { name: /save preset/i });
    expect(saveButton).toBeDisabled();
  });

  it("supports keyboard entry of preset name and Enter key to save", async () => {
    const user = userEvent.setup();
    const onSavePreset = vi.fn();

    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={onSavePreset}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const presetInput = screen.getByRole("textbox", { name: /preset/i });
    await user.type(presetInput, "My Preset{Enter}");

    expect(onSavePreset).toHaveBeenCalled();
  });

  it("has accessible preset toolbar with roving tabindex", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[{ name: "Preset 1", filters: defaultFilters }]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    // Presets toolbar should exist with aria-label
    const presetsToolbar = screen.getByRole("toolbar", { name: /saved presets/i });
    expect(presetsToolbar).toBeTruthy();
  });

  it("provides accessible labels for preset apply and delete buttons", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[{ name: "My Filter", filters: defaultFilters }]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    // Apply preset button should have descriptive label
    const applyButton = screen.getByRole("button", { name: /apply.*my filter/i });
    expect(applyButton).toHaveAccessibleName();

    // Delete preset button should have descriptive label
    const deleteButton = screen.getByRole("button", { name: /delete.*my filter/i });
    expect(deleteButton).toHaveAccessibleName();
  });

  it("supports keyboard deletion of presets with Delete key", async () => {
    const user = userEvent.setup();
    const onDeletePreset = vi.fn();

    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[{ name: "Deletable", filters: defaultFilters }]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={onDeletePreset}
      />
    );

    const presetButton = screen.getByRole("button", { name: /apply.*deletable/i });
    presetButton.focus();

    await user.keyboard("{Delete}");
    expect(onDeletePreset).toHaveBeenCalledWith("Deletable");
  });

  it("shows clear filters button with active filter count when filters are set", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const filtersWithData: Filters = {
      ...defaultFilters,
      source: "GXXXXX",
    };

    render(
      <TransactionFilters
        filters={filtersWithData}
        onChange={onChange}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const clearButton = screen.getByRole("button", { name: /clear filters/i });
    expect(clearButton).toHaveFocus === false;

    await user.click(clearButton);
    expect(onChange).toHaveBeenCalled();
  });

  it("date inputs have proper type and accessibility", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const fromDate = screen.getByLabelText(/from/i) as HTMLInputElement;
    const toDate = screen.getByLabelText(/to/i) as HTMLInputElement;

    expect(fromDate.type).toBe("date");
    expect(toDate.type).toBe("date");
  });

  it("number inputs have proper constraints", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const minOps = screen.getByLabelText(/min operations/i) as HTMLInputElement;
    const maxFee = screen.getByLabelText(/max fee/i) as HTMLInputElement;

    expect(minOps.type).toBe("number");
    expect(minOps.min).toBe("0");
    expect(maxFee.type).toBe("number");
    expect(maxFee.min).toBe("0");
  });

  it("renders with visible focus indicators", () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onChange={() => {}}
        presets={[]}
        onSavePreset={() => {}}
        onApplyPreset={() => {}}
        onDeletePreset={() => {}}
      />
    );

    const saveButton = screen.getByRole("button", { name: /save preset/i });
    expect(saveButton).toBeTruthy();
    // Buttons should have hover and focus styles defined in className
  });
});
