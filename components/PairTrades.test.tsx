// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@/lib/i18n", () => ({
  t: (key: string) => key,
}));
vi.mock("./TimeAgo", () => ({
  default: ({ isoString }: { isoString: string }) => <span>{isoString}</span>,
}));

import PairTrades from "./PairTrades";
import type { PairTradesQuery } from "@/lib/generated/graphql";

afterEach(cleanup);

type Trade = PairTradesQuery["trades"]["items"][number];

function makeTrade(overrides: Partial<Trade> = {}): Trade {
  return {
    id: "trade-1",
    ledgerCloseTime: "2024-01-01T00:00:00Z",
    price: "1.5",
    baseAmount: "10000000",
    baseAssetType: "native",
    baseAssetCode: null,
    counterAssetType: "credit_alphanum4",
    counterAssetCode: "USDC",
    baseAccount: "GABC1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF12345",
    counterAccount: "GXYZ1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF12345",
    baseIsSeller: false,
    transactionHash: "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    ...overrides,
  };
}

describe("PairTrades", () => {
  it("shows an empty state when there are no trades", () => {
    render(
      <PairTrades
        baseAsset="native"
        counterAsset="USDC-GABC"
        pairLabel="XLM/USDC"
        initial={[]}
      />,
    );

    expect(screen.getByText("No trades for XLM/USDC")).toBeInTheDocument();
  });

  it("renders a table with the trades it receives", () => {
    const trades = [makeTrade({ id: "t1" }), makeTrade({ id: "t2", price: "2.0" })];
    render(
      <PairTrades
        baseAsset="native"
        counterAsset="USDC-GABC"
        pairLabel="XLM/USDC"
        initial={trades}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Trades for XLM/USDC" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("row").length).toBeGreaterThan(1);
  });

  it("shows the price and asset names in each row", () => {
    render(
      <PairTrades
        baseAsset="native"
        counterAsset="USDC-GABC"
        pairLabel="XLM/USDC"
        initial={[makeTrade({ price: "1.5", baseAssetType: "native", counterAssetCode: "USDC" })]}
      />,
    );

    expect(screen.getByText(/1\.5.*USDC/)).toBeInTheDocument();
  });

  it("shows dashes when buyer and seller accounts are absent", () => {
    render(
      <PairTrades
        baseAsset="native"
        counterAsset="USDC-GABC"
        pairLabel="XLM/USDC"
        initial={[makeTrade({ baseAccount: null, counterAccount: null, transactionHash: null })]}
      />,
    );

    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(1);
  });
});
