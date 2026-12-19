// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import TransactionExplorerDataNote from "./TransactionExplorerDataNote";

afterEach(cleanup);

const gapText = (start: number, end: number) =>
  `Gap: ledgers ${start.toLocaleString()} to ${end.toLocaleString()}`;

describe("TransactionExplorerDataNote", () => {
  it("always renders the indexer data note", () => {
    render(<TransactionExplorerDataNote />);

    expect(screen.getByText(/About this data:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/from the Lumina indexer, which indexes confirmed/i),
    ).toBeInTheDocument();
  });

  it.each([
    ["undefined", undefined],
    ["null", null],
    ["empty array", []],
  ])("omits the indexing gap warning when gaps is %s", (_label, gaps) => {
    render(<TransactionExplorerDataNote gaps={gaps} />);

    expect(
      screen.queryByRole("heading", { name: /incomplete indexing/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/About this data:/i)).toBeInTheDocument();
  });

  it("renders the indexing gap warning and ledger ranges when gaps are present", () => {
    render(
      <TransactionExplorerDataNote
        gaps={[
          { startLedger: 1_000, endLedger: 1_050 },
          { startLedger: 2_000, endLedger: 2_100 },
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /incomplete indexing/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(gapText(1_000, 1_050))).toBeInTheDocument();
    expect(screen.getByText(gapText(2_000, 2_100))).toBeInTheDocument();
  });

  it("filters gaps using dataStartLedger and dataEndLedger", () => {
    render(
      <TransactionExplorerDataNote
        gaps={[
          { startLedger: 10, endLedger: 19 },
          { startLedger: 30, endLedger: 40 },
          { startLedger: 90, endLedger: 100 },
        ]}
        dataStartLedger={20}
        dataEndLedger={80}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /incomplete indexing/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(gapText(30, 40))).toBeInTheDocument();
    expect(screen.queryByText(gapText(10, 19))).not.toBeInTheDocument();
    expect(screen.queryByText(gapText(90, 100))).not.toBeInTheDocument();
  });

  it("hides the warning when all gaps fall outside the viewed ledger range", () => {
    render(
      <TransactionExplorerDataNote
        gaps={[{ startLedger: 10, endLedger: 19 }]}
        dataStartLedger={50}
        dataEndLedger={100}
      />,
    );

    expect(
      screen.queryByRole("heading", { name: /incomplete indexing/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/About this data:/i)).toBeInTheDocument();
  });
});
