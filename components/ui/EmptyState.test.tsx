// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { EmptyState } from "./EmptyState";

afterEach(cleanup);

describe("EmptyState", () => {
  describe("section variant (default)", () => {
    it("renders the title", () => {
      render(<EmptyState title="No results" />);
      expect(screen.getByText("No results")).toBeTruthy();
    });

    it("renders the description when provided", () => {
      render(<EmptyState title="No results" description="Try a different filter." />);
      expect(screen.getByText("Try a different filter.")).toBeTruthy();
    });

    it("renders the action when provided", () => {
      render(<EmptyState title="No results" action={<button>Add item</button>} />);
      expect(screen.getByRole("button", { name: "Add item" })).toBeTruthy();
    });

    it("uses a dashed border class", () => {
      const { container } = render(<EmptyState title="Empty" />);
      expect(container.firstChild as HTMLElement).toHaveClass("border-dashed");
    });

    it("forwards extra className", () => {
      const { container } = render(<EmptyState title="Empty" className="my-custom" />);
      expect(container.firstChild as HTMLElement).toHaveClass("my-custom");
    });
  });

  describe("inline variant", () => {
    it("renders a paragraph with the title", () => {
      render(<EmptyState title="Nothing here" variant="inline" />);
      const el = screen.getByText("Nothing here");
      expect(el.tagName.toLowerCase()).toBe("p");
    });

    it("renders the action inline", () => {
      render(<EmptyState title="Nothing" variant="inline" action={<a href="#">Add</a>} />);
      expect(screen.getByRole("link", { name: "Add" })).toBeTruthy();
    });
  });

  describe("page variant", () => {
    it("renders the title", () => {
      render(<EmptyState title="Page is empty" variant="page" />);
      expect(screen.getByText("Page is empty")).toBeTruthy();
    });

    it("renders description when provided", () => {
      render(
        <EmptyState
          title="Page is empty"
          description="Nothing has been indexed yet."
          variant="page"
        />,
      );
      expect(screen.getByText("Nothing has been indexed yet.")).toBeTruthy();
    });

    it("renders the action when provided", () => {
      render(
        <EmptyState title="Page is empty" variant="page" action={<button>Refresh</button>} />,
      );
      expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
    });

    it("uses centred layout class", () => {
      const { container } = render(<EmptyState title="Empty" variant="page" />);
      expect(container.firstChild as HTMLElement).toHaveClass("text-center");
    });
  });
});
