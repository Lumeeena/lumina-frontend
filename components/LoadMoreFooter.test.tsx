// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoadMoreFooter from "./LoadMoreFooter";

vi.mock("@/lib/i18n", () => ({
  t: (key: string) =>
    ({
      "loadMore.loadMore": "Load more",
      "loadMore.loading": "Loading",
      "loadMore.retry": "Retry",
    })[key] ?? key,
}));

afterEach(cleanup);

describe("LoadMoreFooter", () => {
  it("loads another page when the load-more button is clicked", async () => {
    const onLoadMore = vi.fn();
    render(
      <LoadMoreFooter
        loading={false}
        error={null}
        hasMore={true}
        endLabel="End of results"
        onLoadMore={onLoadMore}
      />,
    );

    await userEvent.setup().click(screen.getByRole("button", { name: "Load more" }));

    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("announces loading and disables the load-more action", () => {
    render(
      <LoadMoreFooter
        loading={true}
        error={null}
        hasMore={true}
        endLabel="End of results"
        onLoadMore={vi.fn()}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    expect(screen.getByRole("button", { name: "Loading" })).toBeDisabled();
  });

  it("shows an error and retries", async () => {
    const onLoadMore = vi.fn();
    render(
      <LoadMoreFooter
        loading={false}
        error="Network unavailable"
        hasMore={true}
        endLabel="End of results"
        onLoadMore={onLoadMore}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Network unavailable Check your connection, then retry.",
    );
    await userEvent.setup().click(screen.getByRole("button", { name: "Retry" }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("shows the end label when there are no more results", () => {
    render(
      <LoadMoreFooter
        loading={false}
        error={null}
        hasMore={false}
        endLabel="End of results"
        onLoadMore={vi.fn()}
      />,
    );

    expect(screen.getByText("End of results")).toBeVisible();
  });
});
