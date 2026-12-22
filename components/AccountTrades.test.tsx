import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type AccountTradesQuery,
} from "@/lib/generated/graphql";
import { gqlFetch } from "@/lib/graphql";
import AccountTrades from "./AccountTrades";

type Trade = AccountTradesQuery["trades"]["items"][number];

const ACCOUNT = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";
const COUNTERPARTY = "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB2T";

vi.mock("@/lib/graphql", () => ({
  gqlFetch: vi.fn(),
  PUBLIC_GRAPHQL_URL: "https://example.test/graphql",
}));

function makeTrade(id: string, counterAccount = COUNTERPARTY): Trade {
  return {
    id,
    ledgerCloseTime: "2024-02-01T00:00:00Z",
    baseAssetType: "native",
    baseAssetCode: null,
    counterAssetType: "credit_alphanum4",
    counterAssetCode: "USD",
    baseAmount: "12.5",
    counterAmount: "30",
    price: "2.4",
    baseAccount: ACCOUNT,
    counterAccount,
  };
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("AccountTrades", () => {
  it("shows the empty state when there are no trades", () => {
    render(<AccountTrades address={ACCOUNT} initial={[]} />);

    expect(screen.getByText("No trades yet")).toBeInTheDocument();
    expect(
      screen.getByText("Executed trades involving this account will appear here."),
    ).toBeInTheDocument();
  });

  it("renders trade details and loads another page on interaction", async () => {
    const initial = Array.from({ length: 10 }, (_, index) =>
      makeTrade(`trade-${index + 1}`),
    );
    const nextTrade = makeTrade("trade-next");

    vi.mocked(gqlFetch).mockResolvedValueOnce({
      trades: {
        items: [nextTrade],
        pageInfo: { cursor: "next-cursor", hasNextPage: false },
      },
    } as AccountTradesQuery);

    render(<AccountTrades address={ACCOUNT} initial={initial} />);

    expect(
      screen.getByRole("region", { name: "Account trades" }),
    ).toBeInTheDocument();
    expect(screen.getByText("XLM/USD")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: `View counterparty account ${COUNTERPARTY}`,
      }),
    ).toHaveAttribute("href", `/accounts/${COUNTERPARTY}`);
    expect(
      screen.getByRole("link", {
        name: "View account operations for trade trade-1",
      }),
    ).toHaveAttribute("href", `/accounts/${ACCOUNT}#account-operations`);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(
        screen.getByRole("link", {
          name: "View account operations for trade trade-next",
        }),
      ).toBeInTheDocument();
    });
    expect(gqlFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.anything(),
      { address: ACCOUNT, limit: 25, cursor: null },
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });
});
