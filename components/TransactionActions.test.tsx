// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TransactionActions } from "./TransactionActions";

afterEach(cleanup);

vi.mock("./AddressQRCode", () => ({
  AddressQRCode: () => <div>QR Code</div>,
}));

vi.mock("@/lib/exportUtils", () => ({
  copyAsJSON: vi.fn(async () => true),
  exportToCSV: vi.fn(),
  getExportLimitNote: vi.fn(() => ""),
}));

describe("TransactionActions", () => {
  it("renders the copy JSON button for a transaction", () => {
    render(<TransactionActions transaction={{ hash: "abc123" }} />);
    expect(
      screen.getByRole("button", { name: /copy transaction as json/i }),
    ).toBeInTheDocument();
  });

  it("renders without crashing when given an empty transaction object", () => {
    const { container } = render(<TransactionActions transaction={{}} />);
    expect(container).not.toBeEmptyDOMElement();
  });

  it("does not render a CSV export button when no data is supplied", () => {
    render(<TransactionActions transaction={{ hash: "abc123" }} />);
    expect(
      screen.queryByRole("button", { name: /export csv/i }),
    ).not.toBeInTheDocument();
  });
});
