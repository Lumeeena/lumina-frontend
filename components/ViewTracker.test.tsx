// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import ViewTracker from "./ViewTracker";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const addRecentlyViewedMock = vi.fn();

vi.mock("@/lib/recentlyViewed", () => ({
  addRecentlyViewed: (...args: unknown[]) => addRecentlyViewedMock(...args),
}));

describe("ViewTracker", () => {
  it("renders nothing visible", () => {
    const { container } = render(
      <ViewTracker
        id="test-id"
        type="account"
        label="Test Account"
        path="/accounts/test-id"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("calls addRecentlyViewed with the supplied props on mount", () => {
    render(
      <ViewTracker
        id="GABC"
        type="account"
        label="My Account"
        path="/accounts/GABC"
      />,
    );
    expect(addRecentlyViewedMock).toHaveBeenCalledWith(
      "GABC",
      "account",
      "My Account",
      "/accounts/GABC",
    );
  });

  it("calls addRecentlyViewed for a transaction entity type", () => {
    render(
      <ViewTracker
        id="tx-hash-001"
        type="transaction"
        label="Tx 001"
        path="/transactions/tx-hash-001"
      />,
    );
    expect(addRecentlyViewedMock).toHaveBeenCalledWith(
      "tx-hash-001",
      "transaction",
      "Tx 001",
      "/transactions/tx-hash-001",
    );
  });
});
