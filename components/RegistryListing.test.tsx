// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const getRegistryProfiles = vi.hoisted(() => vi.fn());
const cookieMap = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieMap.has(name) ? { name, value: cookieMap.get(name)! } : undefined,
  }),
  headers: async () => ({ get: () => null }),
}));
vi.mock("@/app/registry/data", () => ({ getRegistryProfiles }));
vi.mock("@/app/registry/actions", () => ({ refreshRegistry: vi.fn() }));

// next/link renders as a plain <a> in jsdom.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import RegistryListing from "./RegistryListing";

const profile = (name: string, categories: string[] = []) => ({
  contractId: `C${name.toUpperCase().replace(/\s/g, "")}`,
  owner: "GOWNER",
  name,
  description: "desc",
  active: true,
  registeredAt: 100,
  categories,
  reputation: {
    stake: BigInt(0),
    verified: false,
    slashedTotal: BigInt(0),
    withdrawLockedUntil: 0,
  },
});

beforeEach(() => {
  cookieMap.clear();
  getRegistryProfiles.mockReset().mockResolvedValue([profile("Alpha"), profile("Beta")]);
});

afterEach(cleanup);

describe("RegistryListing", () => {
  it("renders all profiles when no category is selected", async () => {
    render(await RegistryListing({ category: null }));

    expect(screen.getByTestId("registry-list")).toBeTruthy();
    expect(screen.getByText("Alpha")).toBeTruthy();
    expect(screen.getByText("Beta")).toBeTruthy();
  });

  it("renders category filter links including 'All'", async () => {
    render(await RegistryListing({ category: null }));

    expect(screen.getByRole("link", { name: "All" })).toBeTruthy();
  });

  it("shows an empty message when the filtered category has no entries", async () => {
    getRegistryProfiles.mockResolvedValue([profile("Alpha", ["DeFi"])]);
    render(await RegistryListing({ category: "Gaming" }));

    expect(screen.queryByTestId("registry-list")).toBeNull();
    expect(screen.getByText(/no active/i)).toBeTruthy();
  });

  it("shows an error state when the data fetch fails", async () => {
    getRegistryProfiles.mockRejectedValue(new Error("network error"));
    render(await RegistryListing({ category: null }));

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText(/temporarily unavailable/i)).toBeTruthy();
    // Offers a retry path.
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });

  it("translates the filter labels, category names and empty state", async () => {
    cookieMap.set("lumina-locale", "de");
    getRegistryProfiles.mockResolvedValue([]);
    render(await RegistryListing({ category: "Gaming" }));

    expect(
      screen.getByRole("navigation", { name: "Nach Kategorie filtern" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Alle" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Spiele" })).toBeTruthy();
    expect(screen.getByText("Keine aktiven Spiele-Verträge.")).toBeTruthy();
  });
});
