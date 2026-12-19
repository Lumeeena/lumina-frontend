// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import TransactionExplorerDataNote from "./TransactionExplorerDataNote";

afterEach(cleanup);

describe("TransactionExplorerDataNote", () => {
  it("renders the about-this-data note in every case", () => {
    render(<TransactionExplorerDataNote />);
    expect(screen.getByText(/about this data/i)).toBeInTheDocument();
  });

  it("mentions the Lumina indexer in the note", () => {
    render(<TransactionExplorerDataNote />);
    expect(screen.getByText(/Lumina indexer/i)).toBeInTheDocument();
  });

  it("does not render an indexing gap indicator when gaps are absent", () => {
    const { container } = render(<TransactionExplorerDataNote />);
    // No gap heading should appear
    expect(
      container.querySelector('[data-testid="indexing-gap-indicator"]'),
    ).toBeNull();
    expect(
      screen.queryByRole("heading", { name: /incomplete indexing/i }),
    ).toBeNull();
  });

  it("does not render a gap indicator for an empty gaps array", () => {
    render(<TransactionExplorerDataNote gaps={[]} />);
    expect(
      screen.queryByRole("heading", { name: /incomplete indexing/i }),
    ).toBeNull();
  });

  it("renders the IndexingGapIndicator when gaps are present", () => {
    render(
      <TransactionExplorerDataNote
        gaps={[{ startLedger: 100, endLedger: 200 }]}
        dataStartLedger={50}
        dataEndLedger={300}
      />,
    );
    expect(
      screen.getByRole("heading", { name: /incomplete indexing/i }),
    ).toBeInTheDocument();
  });
});
