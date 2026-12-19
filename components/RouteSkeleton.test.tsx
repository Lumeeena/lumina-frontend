// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import RouteSkeleton from "./RouteSkeleton";

afterEach(cleanup);

describe("RouteSkeleton", () => {
  it("renders a status region with the given label", () => {
    render(<RouteSkeleton label="Loading transactions" />);

    expect(screen.getByRole("status", { name: "Loading transactions" })).toBeTruthy();
    expect(screen.getByText("Loading transactions")).toBeTruthy();
  });

  it("renders no card placeholders when cards is 0", () => {
    const { container } = render(<RouteSkeleton label="Loading" cards={0} />);

    // The grid element is only added when cards > 0.
    expect(
      container.querySelector(".grid"),
    ).toBeNull();
  });

  it("renders the requested number of card placeholders", () => {
    render(<RouteSkeleton label="Loading stats" cards={4} rows={0} />);

    // Each card is a bordered box inside the grid.
    const cards = document.querySelectorAll(
      ".grid > div",
    );
    expect(cards.length).toBe(4);
  });

  it("renders the requested number of row placeholders", () => {
    render(<RouteSkeleton label="Loading" rows={5} />);

    // The table area has a header row + N data rows; count only the data rows.
    const area = document.querySelectorAll(
      "[aria-hidden=true] .flex.flex-col.gap-2",
    );
    expect(area.length).toBe(5);
  });

  it("renders filter placeholders when filters > 0", () => {
    render(<RouteSkeleton label="Loading" filters={3} rows={0} />);

    const filters = document.querySelectorAll(".flex.gap-3 > div");
    expect(filters.length).toBe(3);
  });

  it("hides all decorative blocks from assistive technology", () => {
    render(<RouteSkeleton label="Loading" cards={2} filters={2} rows={2} />);

    const hiddenBlocks = document.querySelectorAll("[aria-hidden=true]");
    expect(hiddenBlocks.length).toBeGreaterThan(0);
  });
});
