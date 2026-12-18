// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import PendingTransactions from "./PendingTransactions";
import {
  __resetPendingTransactions,
  trackTransaction,
} from "@/lib/pendingTransactions";

beforeEach(() => {
  __resetPendingTransactions();
});

afterEach(() => {
  cleanup();
});

describe("PendingTransactions accessibility", () => {
  it("passes automated accessibility scan when empty", async () => {
    const { container } = render(<PendingTransactions />);

    // Note: component returns null when no transactions, so container is empty
    // This is intentional - no violations when nothing is rendered
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with in-flight transaction", async () => {
    void trackTransaction("Test Transaction", (report) => {
      report("confirming");
      return new Promise<{ hash: string }>(() => {});
    });

    const { container } = render(<PendingTransactions />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with success transaction", async () => {
    await trackTransaction("Success Transaction", async () => ({
      hash: "test-hash",
    }));

    const { container } = render(<PendingTransactions />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with error transaction", async () => {
    await trackTransaction("Failed Transaction", async () => {
      throw new Error("Test error message");
    }).catch(() => undefined);

    const { container } = render(<PendingTransactions />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("announces successful transaction with status role", async () => {
    await trackTransaction("Register", async () => ({ hash: "abc" }));

    render(<PendingTransactions />);

    // Role status should announce the confirmation
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it("announces failed transaction with alert role", async () => {
    await trackTransaction("Register", async () => {
      throw new Error("Transaction failed");
    }).catch(() => undefined);

    render(<PendingTransactions />);

    // Role alert should announce the error
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("does not announce in-flight phase changes", () => {
    void trackTransaction("Processing", (report) => {
      report("submitting");
      return new Promise<{ hash: string }>(() => {});
    });

    render(<PendingTransactions />);

    // In-flight transactions should not have role status or alert
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("provides accessible dismiss button with descriptive label", async () => {
    const user = userEvent.setup();
    await trackTransaction("Test TX", async () => ({ hash: "test" }));

    render(<PendingTransactions />);

    const dismissButton = screen.getByRole("button", { name: /dismiss/i });
    expect(dismissButton).toHaveAccessibleName();
    expect(dismissButton).toHaveAccessibleName(/Test TX/);
  });

  it("supports keyboard navigation for dismiss button", async () => {
    const user = userEvent.setup();
    await trackTransaction("Keyboard Test", async () => ({ hash: "test" }));

    render(<PendingTransactions />);

    const dismissButton = screen.getByRole("button", { name: /dismiss/i });

    // Test keyboard activation
    dismissButton.focus();
    expect(dismissButton).toHaveFocus();
    await user.keyboard("{Enter}");

    // Button should have dismissed the transaction
    expect(screen.queryByText("Keyboard Test")).toBeNull();
  });

  it("has visible focus indicator on dismiss button", async () => {
    await trackTransaction("Focus Test", async () => ({ hash: "test" }));

    render(<PendingTransactions />);

    const dismissButton = screen.getByRole("button", { name: /dismiss/i });
    expect(dismissButton).toHaveClass("focus-visible:outline");
  });

  it("has proper semantic structure as a section with aria-label", () => {
    void trackTransaction("Structure Test", (report) => {
      report("confirming");
      return new Promise<{ hash: string }>(() => {});
    });

    render(<PendingTransactions />);

    // Section should have aria-label for screen readers
    const section = screen.getByRole("region", { name: /transaction/i });
    expect(section).toBeTruthy();
  });

  it("contains a hidden heading for screen readers", () => {
    void trackTransaction("Heading Test", (report) => {
      report("confirming");
      return new Promise<{ hash: string }>(() => {});
    });

    render(<PendingTransactions />);

    // Should have sr-only heading for structure
    const section = screen.getByRole("region");
    const heading = section.querySelector("h2.sr-only");
    expect(heading).toBeTruthy();
  });

  it("uses list structure for multiple transactions", async () => {
    void trackTransaction("Transaction 1", (report) => {
      report("confirming");
      return new Promise<{ hash: string }>(() => {});
    });

    render(<PendingTransactions />);

    const list = screen.getByRole("list");
    expect(list).toBeTruthy();
  });
});
