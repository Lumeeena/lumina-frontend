// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AssetBrowser, { type AssetSummary } from "./AssetBrowser";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/assets",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);

const asset = {
  asset: "USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
  native: false,
  code: "USDC",
  issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
  supply: "50000.25",
  holders: 120,
} as unknown as AssetSummary;

describe("AssetBrowser", () => {
  it("renders a representative asset and filters the loaded rows", async () => {
    const user = userEvent.setup();
    render(
      <AssetBrowser
        initial={[asset]}
        initialCursor={null}
        initialHasNextPage={false}
        sort="HOLDERS"
      />,
    );

    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Holders" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("USDC")).toBeInTheDocument();
    expect(screen.getByText("120")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "missing");
    expect(screen.queryByText("USDC")).not.toBeInTheDocument();
    expect(
      screen.getByText("No loaded asset matches \u201cmissing\u201d"),
    ).toBeInTheDocument();
  });

  it("shows the empty state when no assets are indexed", () => {
    render(
      <AssetBrowser
        initial={[]}
        initialCursor={null}
        initialHasNextPage={false}
        sort="HOLDERS"
      />,
    );

    expect(screen.getByText("No assets indexed yet")).toBeInTheDocument();
  });
});
