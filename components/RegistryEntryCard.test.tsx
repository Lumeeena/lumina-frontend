// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("@/lib/i18n", () => ({
  t: (key: string) => key,
}));

vi.mock("./RegistrySlashHistory", () => ({
  default: ({ contractId }: { contractId: string }) => (
    <div data-testid="slash-history">{contractId}</div>
  ),
}));

import RegistryEntryCard from "./RegistryEntryCard";
import type { RegistryProfile } from "@/lib/registry";

afterEach(cleanup);

function makeProfile(overrides: Partial<RegistryProfile> = {}): RegistryProfile {
  return {
    contractId: "CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ",
    owner: "GABC1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF12345",
    name: "Test Protocol",
    description: "A test contract.",
    active: true,
    registeredAt: 100,
    categories: [],
    reputation: {
      verified: false,
      stake: BigInt(0),
      slashedTotal: BigInt(0),
      withdrawLockedUntil: 0,
    },
    ...overrides,
  };
}

describe("RegistryEntryCard", () => {
  it("renders the protocol name and description", () => {
    render(<RegistryEntryCard profile={makeProfile()} />);

    expect(screen.getByText("Test Protocol")).toBeInTheDocument();
    expect(screen.getByText("A test contract.")).toBeInTheDocument();
  });

  it("links to the contract page", () => {
    render(<RegistryEntryCard profile={makeProfile()} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      "/contracts/CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ",
    );
  });

  it("renders category labels when categories are present", () => {
    render(
      <RegistryEntryCard
        profile={makeProfile({ categories: ["DeFi", "Oracle"] })}
      />,
    );

    expect(screen.getByText("DeFi")).toBeInTheDocument();
    expect(screen.getByText("Oracle")).toBeInTheDocument();
  });

  it("renders tags and marks the active tag", () => {
    render(
      <RegistryEntryCard
        profile={makeProfile({ tags: ["dex", "amm"] })}
        activeTag="dex"
      />,
    );

    expect(screen.getByRole("link", { name: "#dex" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "#amm" })).toHaveAttribute("href", "/registry?tag=amm");
  });

  it("shows no category list when categories are empty", () => {
    render(<RegistryEntryCard profile={makeProfile({ categories: [], tags: [] })} />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows the verified badge when the entry is verified", () => {
    render(
      <RegistryEntryCard
        profile={makeProfile({ reputation: { verified: true, stake: BigInt(0), slashedTotal: BigInt(0), withdrawLockedUntil: 0 } })}
      />,
    );

    expect(screen.getByText("Verified")).toBeInTheDocument();
  });

  it("includes the slash history section", () => {
    render(<RegistryEntryCard profile={makeProfile()} />);

    expect(screen.getByTestId("slash-history")).toBeInTheDocument();
  });
});
