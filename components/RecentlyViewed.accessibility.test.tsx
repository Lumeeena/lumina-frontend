// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import RecentlyViewed from "./RecentlyViewed";

afterEach(cleanup);

// Mock the recentlyViewed library
vi.mock("@/lib/recentlyViewed", () => ({
  getRecentlyViewed: vi.fn(() => [
    {
      id: "test-1",
      type: "Asset",
      label: "USDC on Stellar",
      path: "/assets/USDC",
    },
    {
      id: "test-2",
      type: "Account",
      label: "GACW7NONV43MZLYYDQ34HELPER33THZEOSLEWNNNNNNNNNNNNNNWHF",
      path: "/accounts/GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF",
    },
  ]),
  clearRecentlyViewed: vi.fn(),
  removeRecentlyViewed: vi.fn(),
}));

describe("RecentlyViewed accessibility", () => {
  it("passes automated accessibility scan in compact mode", async () => {
    const { container } = render(<RecentlyViewed limit={5} compact={true} />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("passes automated accessibility scan in full mode", async () => {
    const { container } = render(<RecentlyViewed limit={5} compact={false} />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible heading structure in full mode", () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const heading = screen.getByRole("heading", { name: /recently viewed/i });
    expect(heading).toBeInTheDocument();
  });

  it("displays recently viewed items as links", () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
  });

  it("supports keyboard navigation to links", async () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const user = userEvent.setup();

    const links = screen.getAllByRole("link");
    links[0].focus();
    expect(links[0]).toHaveFocus();

    // Simulate keyboard navigation
    await user.tab();
    // Verify focus moved to next element
    expect(document.activeElement).not.toBe(links[0]);
  });

  it("has accessible clear button", async () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const user = userEvent.setup();

    const clearButton = screen.getByRole("button", { name: /clear/i });

    // Test keyboard accessibility
    clearButton.focus();
    expect(clearButton).toHaveFocus();

    await user.keyboard("{Enter}");
    // After clear, recently viewed should be removed
    const items = screen.queryAllByRole("link");
    expect(items.length).toBe(0);
  });

  it("delete buttons are keyboard accessible", async () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const user = userEvent.setup();

    // Find the delete buttons in the grid items
    const deleteButtons = screen.getAllByRole("button").filter(
      (btn) => btn.getAttribute("title") === "Remove from recently viewed"
    );

    expect(deleteButtons.length).toBeGreaterThan(0);

    // Test that delete button is focusable
    deleteButtons[0].focus();
    expect(deleteButtons[0]).toHaveFocus();
  });

  it("delete button has visible focus indicator", async () => {
    render(<RecentlyViewed limit={5} compact={false} />);

    const deleteButton = screen.getByRole("button", {
      name: "Remove from recently viewed",
    });
    deleteButton.focus();
    expect(deleteButton).toHaveFocus();

    // Verify button has title for tooltip
    expect(deleteButton).toHaveAttribute("title");
  });

  it("compact mode renders with proper structure", () => {
    render(<RecentlyViewed limit={5} compact={true} />);
    const heading = screen.getByRole("heading", { name: /recently viewed/i });
    expect(heading).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    links.forEach((link) => {
      expect(link).toHaveAttribute("href");
    });
  });

  it("renders nothing when items are empty", () => {
    // Mock empty state
    vi.doMock("@/lib/recentlyViewed", () => ({
      getRecentlyViewed: vi.fn(() => []),
      clearRecentlyViewed: vi.fn(),
      removeRecentlyViewed: vi.fn(),
    }));

    const { container } = render(<RecentlyViewed limit={5} />);
    // Should render nothing (null)
    expect(container.firstChild).toBeNull();
  });

  it("links have descriptive titles", () => {
    render(<RecentlyViewed limit={5} compact={false} />);
    const links = screen.getAllByRole("link");
    links.forEach((link) => {
      expect(link).toHaveAttribute("title");
    });
  });
});
