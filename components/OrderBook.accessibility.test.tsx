// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { wcagViolations } from "@/lib/axeScan";
import { buildOrderBook } from "@/lib/orderBook";
import OrderBook from "./OrderBook";

afterEach(() => {
  cleanup();
});

const PAIR = "XLM / USDC";

describe("OrderBook accessibility", () => {
  it("passes automated accessibility scan with empty order book", async () => {
    const { container } = render(
      <OrderBook view={buildOrderBook([], [])} pairLabel={PAIR} />
    );

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with bids and asks", async () => {
    const view = buildOrderBook(
      [
        { price: "1.2", amount: "10" },
        { price: "1.3", amount: "5" },
      ],
      [{ price: "1.4", amount: "3" }]
    );
    const { container } = render(<OrderBook view={view} pairLabel={PAIR} />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan with only bids", async () => {
    const view = buildOrderBook([{ price: "1.3", amount: "5" }], []);
    const { container } = render(<OrderBook view={view} pairLabel={PAIR} />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible table structure with proper captions and headers", () => {
    const view = buildOrderBook(
      [{ price: "1.2", amount: "10" }],
      [{ price: "1.4", amount: "3" }]
    );
    render(<OrderBook view={view} pairLabel={PAIR} />);

    // Verify tables have captions for screen readers
    expect(screen.getByRole("table", { name: "Bids for XLM / USDC" })).toBeTruthy();
    expect(screen.getByRole("table", { name: "Asks for XLM / USDC" })).toBeTruthy();

    // Verify column headers have scope
    const bidsTable = screen.getByRole("table", { name: "Bids for XLM / USDC" });
    expect(within(bidsTable).getByRole("columnheader", { name: "Bid price" })).toHaveAttribute("scope", "col");
    expect(within(bidsTable).getByRole("columnheader", { name: "Amount" })).toHaveAttribute("scope", "col");
  });

  it("has proper semantic structure with sections labeled by headings", () => {
    const view = buildOrderBook(
      [{ price: "1.2", amount: "10" }],
      [{ price: "1.4", amount: "3" }]
    );
    render(<OrderBook view={view} pairLabel={PAIR} />);

    // Verify sections are properly labeled
    const bidsSection = screen.getByRole("region", { name: "Bids" }).parentElement;
    expect(bidsSection?.querySelector("h3")).toHaveTextContent("Bids");

    const asksSection = screen.getByRole("region", { name: "Asks" }).parentElement;
    expect(asksSection?.querySelector("h3")).toHaveTextContent("Asks");
  });

  it("announces empty state with status role", () => {
    render(<OrderBook view={buildOrderBook([], [])} pairLabel={PAIR} />);

    const statusElement = screen.getByRole("status");
    expect(statusElement).toHaveTextContent(`No open offers for ${PAIR} yet.`);
  });

  it("uses visually hidden text for decorative depth bar", () => {
    const view = buildOrderBook(
      [{ price: "1.2", amount: "10" }],
      []
    );
    render(<OrderBook view={view} pairLabel={PAIR} />);

    // The depth bar should be aria-hidden since the value is in the Total column
    const depthBar = screen.getByRole("table", { name: "Bids for XLM / USDC" })
      .querySelector('[aria-hidden="true"]');
    expect(depthBar).toBeTruthy();
  });
});
