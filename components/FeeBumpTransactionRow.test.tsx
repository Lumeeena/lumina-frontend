// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { Transaction } from "@/lib/types";
import FeeBumpTransactionRow from "./FeeBumpTransactionRow";

vi.mock("@/lib/useNetwork", () => ({
  useNetwork: () => ({ network: "testnet" }),
}));

const PAYER = "GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRS";
const INNER = "GINNERABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQ";
const HASH = "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";

afterEach(cleanup);

describe("FeeBumpTransactionRow", () => {
  it("renders fee payer and inner transaction details with network-aware links", () => {
    const feePayer = {
      sourceAccount: PAYER,
      feeCharged: "1000000",
    } as Transaction;

    render(
      <FeeBumpTransactionRow
        feePayerTransaction={feePayer}
        innerTransaction={{
          hash: HASH,
          sourceAccount: INNER,
          operationCount: 3,
          successful: false,
        }}
      />,
    );

    expect(screen.getByText("Fee Payer")).toBeInTheDocument();
    expect(screen.getByText("Inner Transaction")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.getByText(/Operations:\s*3/)).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.classList.contains("mt-1") &&
          element.textContent?.includes("1,000,000") === true,
      ),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: HASH })).toHaveAttribute(
      "href",
      `/transactions/${HASH}?network=testnet`,
    );
  });

  it("renders only fee payer details when no inner transaction exists", () => {
    render(
      <FeeBumpTransactionRow
        feePayerTransaction={
          {
            sourceAccount: PAYER,
            feeCharged: "100",
          } as Transaction
        }
        innerTransaction={null}
      />,
    );

    expect(screen.queryByText("Inner Transaction")).not.toBeInTheDocument();
  });
});
