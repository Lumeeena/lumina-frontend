// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { TransactionActions } from "./TransactionActions";

const copyAsJSONMock = vi.fn();

vi.mock("@/lib/exportUtils", () => ({
  copyAsJSON: (...args: unknown[]) => copyAsJSONMock(...args),
  exportToCSV: vi.fn(),
  getExportLimitNote: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  copyAsJSONMock.mockReset();
});

describe("TransactionActions", () => {
  const sampleTransaction = {
    hash: "abc123def456",
    ledger: 52_100_000,
    successful: true,
    feeCharged: "100",
  };

  it("renders the Copy JSON button scoped to the transaction entity", () => {
    render(<TransactionActions transaction={sampleTransaction} />);

    const copyButton = screen.getByRole("button", {
      name: "Copy transaction as JSON",
    });
    expect(copyButton).toBeInTheDocument();
    expect(copyButton).toHaveTextContent("Copy JSON");
    expect(
      screen.queryByRole("button", { name: "Export as CSV" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Toggle QR code" }),
    ).not.toBeInTheDocument();
  });

  it("copies the transaction as JSON, shows Copied! feedback, and resets after 2 seconds", async () => {
    vi.useFakeTimers();
    copyAsJSONMock.mockResolvedValueOnce(true);

    render(<TransactionActions transaction={sampleTransaction} />);

    const copyButton = screen.getByRole("button", {
      name: "Copy transaction as JSON",
    });

    await act(async () => {
      fireEvent.click(copyButton);
    });

    expect(copyAsJSONMock).toHaveBeenCalledTimes(1);
    expect(copyAsJSONMock).toHaveBeenCalledWith(
      sampleTransaction,
      "transaction",
    );
    expect(copyButton).toHaveTextContent("Copied!");

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyButton).toHaveTextContent("Copy JSON");
  });

  it("keeps the Copy JSON label when clipboard copy fails", async () => {
    copyAsJSONMock.mockResolvedValueOnce(false);

    render(<TransactionActions transaction={sampleTransaction} />);

    const copyButton = screen.getByRole("button", {
      name: "Copy transaction as JSON",
    });

    await act(async () => {
      fireEvent.click(copyButton);
    });

    expect(copyAsJSONMock).toHaveBeenCalledWith(
      sampleTransaction,
      "transaction",
    );
    expect(copyButton).toHaveTextContent("Copy JSON");
    expect(copyButton).not.toHaveTextContent("Copied!");
  });

  it("handles an empty transaction object cleanly", async () => {
    copyAsJSONMock.mockResolvedValueOnce(true);

    render(<TransactionActions transaction={{}} />);

    const copyButton = screen.getByRole("button", {
      name: "Copy transaction as JSON",
    });

    await act(async () => {
      fireEvent.click(copyButton);
    });

    expect(copyAsJSONMock).toHaveBeenCalledWith({}, "transaction");
    expect(copyButton).toHaveTextContent("Copied!");
  });
});
