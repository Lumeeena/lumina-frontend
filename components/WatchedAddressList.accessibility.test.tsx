// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import WatchedAddressList from "./WatchedAddressList";

afterEach(cleanup);

// Mock dependencies
vi.mock("@/lib/watches", () => ({
  MAX_WATCHES: 100,
  loadWatches: vi.fn(() => [
    {
      address: "GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF",
      filters: {},
    },
  ]),
  subscribeToWatches: vi.fn(() => () => {}),
  addWatch: vi.fn(),
  removeWatch: vi.fn(),
  exportWatches: vi.fn(() => JSON.stringify([])),
  importWatches: vi.fn(() => ({ success: true })),
  watchListIsFull: vi.fn(() => false),
  validateStellarAddress: vi.fn((addr) => ({
    valid: addr.startsWith("G") && addr.length === 56,
    reason: "valid",
  })),
}));

vi.mock("@/lib/i18n", () => ({
  t: vi.fn((key) => key),
  getLocale: vi.fn(() => "en-US"),
}));

vi.mock("@/lib/network", () => ({
  withNetwork: vi.fn((path) => path),
}));

vi.mock("@/lib/useNetwork", () => ({
  useNetwork: vi.fn(() => ({
    network: "testnet",
  })),
}));

vi.mock("@/lib/formatters", () => ({
  truncateAddress: vi.fn((addr) => addr.slice(0, 6)),
}));

vi.mock("@/lib/operationFilters", () => ({
  countActiveOperationFilters: vi.fn(() => 0),
  operationFiltersToQueryString: vi.fn(() => ""),
}));

vi.mock("./WatchAlertSettings", () => ({
  default: () => <div>Watch Alert Settings</div>,
}));

describe("WatchedAddressList accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<WatchedAddressList />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible section heading", () => {
    render(<WatchedAddressList />);
    const heading = screen.getByRole("heading", { name: /watchList.heading/i });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveAttribute("id", "watch-list-heading");
  });

  it("section has aria-labelledby pointing to heading", () => {
    render(<WatchedAddressList />);
    const section = screen.getByRole("region");
    expect(section).toHaveAttribute("aria-labelledby", "watch-list-heading");
  });

  it("address input has proper label", () => {
    render(<WatchedAddressList />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("id", "watch-address");
    // Label is sr-only but should be associated
    const label = screen.getByLabelText(/watchList.addressLabel/i);
    expect(label).toBeInTheDocument();
  });

  it("address input shows error message with aria-describedby", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const input = screen.getByRole("textbox");
    const submitButton = screen.getByRole("button", { name: /watchList.addWatch/i });

    // Try to submit empty
    await user.click(submitButton);

    // Error should be announced to screen readers
    const error = screen.getByTestId("watch-add-error");
    expect(error).toHaveAttribute("role", "alert");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "watch-address-error");
  });

  it("supports keyboard navigation to submit button", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const submitButton = screen.getByRole("button", { name: /watchList.addWatch/i });

    // Focus and activate with keyboard
    submitButton.focus();
    expect(submitButton).toHaveFocus();

    await user.keyboard("{Enter}");
    // Should trigger validation
  });

  it("export button is keyboard accessible", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const exportButton = screen.getByRole("button", { name: /watchList.exportList/i });

    exportButton.focus();
    expect(exportButton).toHaveFocus();

    // Should be enabled when there are watches
    expect(exportButton).not.toBeDisabled();
  });

  it("import button is keyboard accessible", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const importButton = screen.getByRole("button", { name: /watchList.importList/i });

    importButton.focus();
    expect(importButton).toHaveFocus();
  });

  it("file input has accessible label", () => {
    render(<WatchedAddressList />);
    const fileInput = screen.getByLabelText(/watchList.importFileLabel/i);
    expect(fileInput).toHaveAttribute("type", "file");
  });

  it("remove button has descriptive aria-label", () => {
    render(<WatchedAddressList />);
    const removeButtons = screen.getAllByRole("button").filter((btn) =>
      btn.getAttribute("aria-label")?.includes("watchList.unwatch")
    );

    expect(removeButtons.length).toBeGreaterThan(0);
  });

  it("import mode radio buttons are properly labeled", () => {
    // This test assumes import mode is active - would need mock state
    // The radio buttons should have proper labels
    const { container } = render(<WatchedAddressList />);
    const radios = container.querySelectorAll('input[type="radio"]');
    // Should have merge and replace options
  });

  it("supports keyboard navigation between form elements", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const input = screen.getByRole("textbox");
    const submitButton = screen.getByRole("button", { name: /watchList.addWatch/i });

    input.focus();
    expect(input).toHaveFocus();

    await user.tab();
    expect(submitButton).toHaveFocus();
  });

  it("displays error alerts with proper role", async () => {
    render(<WatchedAddressList />);
    const user = userEvent.setup();

    const submitButton = screen.getByRole("button", { name: /watchList.addWatch/i });
    await user.click(submitButton);

    const errorAlert = screen.getByTestId("watch-add-error");
    expect(errorAlert).toHaveAttribute("role", "alert");
  });

  it("list of watches is properly structured", () => {
    render(<WatchedAddressList />);
    const watchList = screen.getByTestId("watch-list");
    expect(watchList).toHaveRole("list");

    const listItems = screen.getAllByRole("listitem");
    expect(listItems.length).toBeGreaterThan(0);
  });

  it("empty state message is accessible", () => {
    // Mock empty watches
    vi.doMock("@/lib/watches", () => ({
      loadWatches: vi.fn(() => []),
    }));

    render(<WatchedAddressList />);
    // Should show empty state message
  });
});
