// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import ViewTracker from "./ViewTracker";
import {
  RECENTLY_VIEWED_KEY,
  clearRecentlyViewed,
  readRecentlyViewed,
} from "@/lib/recentlyViewed";

describe("ViewTracker", () => {
  beforeEach(() => {
    clearRecentlyViewed();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    clearRecentlyViewed();
    vi.restoreAllMocks();
  });

  it("renders nothing in the DOM while recording the viewed entity on mount", () => {
    const { container } = render(
      <ViewTracker
        id="GABC123456789"
        type="account"
        label="GABC...6789"
        path="/accounts/GABC123456789"
      />,
    );

    expect(container).toBeEmptyDOMElement();

    const stored = readRecentlyViewed();
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({
      id: "GABC123456789",
      type: "account",
      label: "GABC...6789",
      path: "/accounts/GABC123456789",
    });
    expect(typeof stored[0].timestamp).toBe("number");
  });

  it("records a new entry when props change and keeps the latest item first", () => {
    const { rerender } = render(
      <ViewTracker
        id="tx-1"
        type="transaction"
        label="Tx 1"
        path="/transactions/tx-1"
      />,
    );

    rerender(
      <ViewTracker
        id="C123"
        type="contract"
        label="Contract 123"
        path="/contracts/C123"
      />,
    );

    const stored = readRecentlyViewed();
    expect(stored).toHaveLength(2);
    expect(stored.map((item) => [item.id, item.type])).toEqual([
      ["C123", "contract"],
      ["tx-1", "transaction"],
    ]);
  });

  it("deduplicates repeated views of the same entity id and type and updates its label", () => {
    const { rerender } = render(
      <ViewTracker
        id="GACC1"
        type="account"
        label="Old Label"
        path="/accounts/GACC1"
      />,
    );

    rerender(
      <ViewTracker
        id="GACC1"
        type="account"
        label="Updated Label"
        path="/accounts/GACC1"
      />,
    );

    const stored = readRecentlyViewed();
    expect(stored).toHaveLength(1);
    expect(stored[0].label).toBe("Updated Label");
  });

  it("does not throw when localStorage is unavailable or throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(() =>
      render(
        <ViewTracker
          id="tx-err"
          type="transaction"
          label="Error Tx"
          path="/transactions/tx-err"
        />,
      ),
    ).not.toThrow();
  });

  it("recovers cleanly when existing localStorage JSON is corrupted", () => {
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, "{not-valid-json");

    render(
      <ViewTracker
        id="tx-recover"
        type="transaction"
        label="Recovered Tx"
        path="/transactions/tx-recover"
      />,
    );

    const stored = readRecentlyViewed();
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe("tx-recover");
  });
});
