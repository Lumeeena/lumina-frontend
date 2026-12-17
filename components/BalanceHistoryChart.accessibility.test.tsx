// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { wcagViolations } from "@/lib/axeScan";
import BalanceHistoryChart from "./BalanceHistoryChart";
import * as balanceHistoryLib from "@/lib/balanceHistory";

afterEach(cleanup);

// Mock the GraphQL fetch
vi.mock("@/lib/graphql", () => ({
  gqlFetch: vi.fn().mockResolvedValue({
    accountBalanceHistory: {
      snapshots: [
        { blockTime: 1700000000, balance: "100.0" },
        { blockTime: 1700086400, balance: "105.5" },
        { blockTime: 1700172800, balance: "103.2" },
      ],
      from: 1697408400,
      to: 1700086800,
    },
  }),
  PUBLIC_GRAPHQL_URL: "https://api.example.com/graphql",
}));

// Mock queryCache
vi.mock("@/lib/queryCache", () => ({
  queryKey: vi.fn(() => "test-key"),
  queryGeneration: vi.fn(() => 1),
  readQuery: vi.fn(() => null),
  writeQuery: vi.fn(),
  isFresh: vi.fn(() => false),
}));

// Mock useAbortScope
vi.mock("@/lib/useAbortScope", () => ({
  useAbortScope: vi.fn(() => ({
    next: () => ({
      signal: new AbortSignal(),
      isCurrent: () => true,
    }),
  })),
}));

// Mock balanceHistory
vi.mock("@/lib/balanceHistory", () => ({
  BALANCE_HISTORY_DAYS: 90,
  balanceHistoryRange: vi.fn(() => ({ from: 1697408400, to: 1700086800 })),
  dailyBalances: vi.fn(() => [
    { at: 1700000000, balance: "100.0" },
    { at: 1700086400, balance: "105.5" },
    { at: 1700172800, balance: "103.2" },
  ]),
  sampleLabel: (timestamp: number) => new Date(timestamp * 1000).toLocaleDateString(),
}));

// Mock AreaChart
vi.mock("@/components/charts/AreaChart", () => ({
  AreaChart: ({ title, description, data }: any) => (
    <div
      role="img"
      aria-label={title}
      data-testid="area-chart"
    >
      <p>{description}</p>
      {data.map((d: any) => (
        <div key={d.label}>{d.label}: {d.value}</div>
      ))}
    </div>
  ),
}));

// Mock EmptyState
vi.mock("@/components/ui/EmptyState", () => ({
  EmptyState: ({ title, description }: any) => (
    <div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  ),
}));

// Mock InlineError
vi.mock("@/components/ui/InlineError", () => ({
  InlineError: ({ message, onRetry }: any) => (
    <div>
      <p>{message}</p>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

describe("BalanceHistoryChart accessibility", () => {
  it("passes automated accessibility scan on successful load", async () => {
    const { container } = render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      expect(screen.getByTestId("area-chart")).toBeTruthy();
    });

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("announces loading state to screen readers", () => {
    const { container } = render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    const status = screen.getByRole("status");
    expect(status).toHaveClass("sr-only");
    expect(status).toHaveTextContent("Loading Stellar balance history");
  });

  it("hides loading skeleton from screen readers", () => {
    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    const skeleton = screen.getByRole("img", { hidden: true });
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
  });

  it("renders chart with accessible title and description", async () => {
    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      const chart = screen.getByTestId("area-chart");
      expect(chart).toHaveAttribute("role", "img");
      expect(chart).toHaveAttribute("aria-label", "Stellar balance");
    });
  });

  it("includes chart description for accessibility", async () => {
    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      expect(screen.getByText(/This account's Stellar balance once a day/)).toBeTruthy();
    });
  });

  it("displays empty state with accessible text", async () => {
    // Mock empty data
    vi.mocked(balanceHistoryLib.dailyBalances).mockReturnValueOnce([]);

    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      expect(screen.getByText(/No Stellar balance/)).toBeTruthy();
    });
  });

  it("provides accessible error state", async () => {
    // Mock fetch error
    const { gqlFetch } = await import("@/lib/graphql");
    vi.mocked(gqlFetch).mockRejectedValueOnce(new Error("Network error"));

    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      expect(screen.getByText("Network error")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    });
  });

  it("includes caption text for context", async () => {
    render(
      <BalanceHistoryChart address="GADDRESS" asset="XLM" label="Stellar" />
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Daily balance · the last 90 days/)
      ).toBeTruthy();
    });
  });

  it("renders with correct asset label in all text", async () => {
    render(
      <BalanceHistoryChart address="GADDRESS" asset="USDC:ISSUER" label="USDC" />
    );

    await waitFor(() => {
      expect(screen.getByRole("img", { name: "USDC balance" })).toBeTruthy();
    });
  });
});
