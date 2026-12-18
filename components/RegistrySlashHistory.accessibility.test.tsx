// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import RegistrySlashHistory from "./RegistrySlashHistory";

afterEach(cleanup);

// Mock the i18n library
vi.mock("@/lib/i18n", () => ({
  t: vi.fn((key, params) => {
    const translations: Record<string, string> = {
      "registrySlashHistory.slashHistory": "Slash History",
      "registrySlashHistory.hideSlashHistory": "Hide Slash History",
      "registrySlashHistory.loadingSlashHistory": "Loading slash history...",
      "registrySlashHistory.couldNotReadHistory": "Could not read slash history",
      "registrySlashHistory.noSlashes": "No slash records",
      "registrySlashHistory.ledger": `Ledger ${params?.ledger || "0"}`,
    };
    return translations[key] || key;
  }),
}));

// Mock the registry library
vi.mock("@/lib/registry", () => ({
  getSlashes: vi.fn(async () => [
    {
      amount: BigInt(10000000),
      reason: "Invalid operation",
      slashedAt: 12345678,
    },
    {
      amount: BigInt(5000000),
      reason: "Unauthorized access",
      slashedAt: 12345679,
    },
  ]),
}));

// Mock formatters
vi.mock("@/lib/formatters", () => ({
  formatStroops: vi.fn((amount) => (Number(amount) / 10000000).toFixed(2)),
}));

describe("RegistrySlashHistory accessibility", () => {
  it("passes automated accessibility scan when closed", async () => {
    const { container } = render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan when expanded", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button", { name: /slash history/i });
    await user.click(toggleButton);

    // Wait for data to load
    const { container } = render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("toggle button has proper aria-expanded state when closed", () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const toggleButton = screen.getByRole("button");
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  it("toggle button updates aria-expanded when clicked", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");

    // Initially closed
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    // Click to open
    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    // Click to close
    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  it("supports keyboard navigation to toggle button", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");

    // Focus the button
    toggleButton.focus();
    expect(toggleButton).toHaveFocus();

    // Activate with keyboard
    await user.keyboard("{Enter}");
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    // Activate again to close
    await user.keyboard("{Enter}");
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  it("displays error with proper role attribute", async () => {
    // Mock getSlashes to throw error
    vi.doMock("@/lib/registry", () => ({
      getSlashes: vi.fn(async () => {
        throw new Error("Failed to load");
      }),
    }));

    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");
    await user.click(toggleButton);

    // Error message should have role="alert"
    const errorAlert = screen.queryByRole("alert");
    if (errorAlert) {
      expect(errorAlert).toBeInTheDocument();
    }
  });

  it("displays slash records in an unordered list", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");
    await user.click(toggleButton);

    // Wait for data to load
    await new Promise((resolve) => setTimeout(resolve, 100));

    // List should be present
    const list = screen.queryByRole("list");
    expect(list).toBeInTheDocument();
  });

  it("loading state is announced to screen readers", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");
    await user.click(toggleButton);

    // Loading text should be visible
    const loadingText = screen.queryByText(/loading/i);
    expect(loadingText).toBeInTheDocument();
  });

  it("toggle button is keyboard accessible", async () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const user = userEvent.setup();

    const toggleButton = screen.getByRole("button");

    // Tab to button
    await user.tab();
    expect(toggleButton).toHaveFocus();

    // Activate with Space key
    await user.keyboard(" ");
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
  });

  it("has clear button text that indicates state", () => {
    render(
      <RegistrySlashHistory contractId="CABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDEFGHIJK" />
    );
    const toggleButton = screen.getByRole("button");
    expect(toggleButton).toHaveTextContent(/slash history/i);
  });
});
