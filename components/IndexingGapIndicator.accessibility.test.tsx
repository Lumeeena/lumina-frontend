// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { wcagViolations } from "@/lib/axeScan";
import IndexingGapIndicator from "./IndexingGapIndicator";

afterEach(cleanup);

describe("IndexingGapIndicator accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <IndexingGapIndicator gaps={[{ startLedger: 100, endLedger: 250 }]} />,
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("renders nothing without accessible violations when no gaps exist", async () => {
    const { container } = render(<IndexingGapIndicator gaps={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("has accessible heading structure", () => {
    render(<IndexingGapIndicator gaps={[{ startLedger: 100, endLedger: 250 }]} />);

    const heading = screen.getByRole("heading", { name: /incomplete indexing/i });
    expect(heading).toBeInTheDocument();
    expect(heading.tagName).toBe("H3");
  });

  it("announces warning message with descriptive text", () => {
    render(<IndexingGapIndicator gaps={[{ startLedger: 100, endLedger: 250 }]} />);

    expect(
      screen.getByText(/data you are viewing includes gaps in indexing/i),
    ).toBeInTheDocument();
  });

  it("displays gap information in accessible format", () => {
    render(
      <IndexingGapIndicator
        gaps={[
          { startLedger: 100, endLedger: 250 },
          { startLedger: 500, endLedger: 750 },
        ]}
      />,
    );

    expect(screen.getByText(/Gap: ledgers 100 to 250/)).toBeInTheDocument();
    expect(screen.getByText(/Gap: ledgers 500 to 750/)).toBeInTheDocument();
  });

  it("formats large numbers with locale separators for accessibility", () => {
    render(
      <IndexingGapIndicator gaps={[{ startLedger: 1_000_000, endLedger: 1_500_000 }]} />,
    );

    const gapText = screen.getByText(/Gap: ledgers/);
    expect(gapText.textContent).toContain("1,000,000");
    expect(gapText.textContent).toContain("1,500,000");
  });

  it("contains warning indicator with aria-hidden for decorative emoji", () => {
    const { container } = render(
      <IndexingGapIndicator gaps={[{ startLedger: 100, endLedger: 250 }]} />,
    );

    const warningIcon = container.querySelector('[aria-hidden="true"]');
    expect(warningIcon).toBeInTheDocument();
    expect(warningIcon).toHaveTextContent("⚠️");
  });

  it("displays only relevant gaps within viewed range", () => {
    render(
      <IndexingGapIndicator
        gaps={[
          { startLedger: 10, endLedger: 20 },
          { startLedger: 40, endLedger: 60 },
          { startLedger: 80, endLedger: 90 },
        ]}
        viewedLedgerStart={30}
        viewedLedgerEnd={70}
      />,
    );

    expect(screen.getByText(/Gap: ledgers 40 to 60/)).toBeInTheDocument();
    expect(screen.queryByText(/Gap: ledgers 10 to 20/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Gap: ledgers 80 to 90/)).not.toBeInTheDocument();
  });

  it("renders nothing when all gaps are outside viewed range", async () => {
    const { container } = render(
      <IndexingGapIndicator
        gaps={[{ startLedger: 10, endLedger: 20 }]}
        viewedLedgerStart={50}
        viewedLedgerEnd={100}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("has proper semantic structure with role implications", () => {
    render(<IndexingGapIndicator gaps={[{ startLedger: 100, endLedger: 250 }]} />);

    const alertRegion = screen.getByRole("region");
    expect(alertRegion).toBeInTheDocument();

    const heading = screen.getByRole("heading");
    expect(heading).toBeInTheDocument();
  });

  it("lists all gaps in order for accessibility", () => {
    const gaps = [
      { startLedger: 5, endLedger: 9 },
      { startLedger: 30, endLedger: 35 },
      { startLedger: 70, endLedger: 85 },
    ];
    render(<IndexingGapIndicator gaps={gaps} />);

    const gapTexts = screen.getAllByText(/^Gap: ledgers/);
    expect(gapTexts).toHaveLength(3);
    expect(gapTexts[0].textContent).toContain("5 to 9");
    expect(gapTexts[1].textContent).toContain("30 to 35");
    expect(gapTexts[2].textContent).toContain("70 to 85");
  });

  it("maintains readability of gap information with proper spacing", () => {
    render(
      <IndexingGapIndicator
        gaps={[
          { startLedger: 100, endLedger: 200 },
          { startLedger: 300, endLedger: 400 },
        ]}
      />,
    );

    const gapTexts = screen.getAllByText(/^Gap: ledgers/);
    expect(gapTexts).toHaveLength(2);

    gapTexts.forEach((text) => {
      expect(text).toBeInTheDocument();
    });
  });
});
