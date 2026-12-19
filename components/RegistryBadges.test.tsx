// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { VerifiedBadge, StakeBadge, LifetimeSlashedBadge } from "./RegistryBadges";

afterEach(cleanup);

describe("VerifiedBadge", () => {
  it("renders the verified label", () => {
    render(<VerifiedBadge />);

    expect(screen.getByText("Verified")).toBeInTheDocument();
  });

  it("includes a title explaining the attestation", () => {
    const { container } = render(<VerifiedBadge />);

    expect(container.querySelector("[title]")?.getAttribute("title")).toBe(
      "Attested by registry governance",
    );
  });
});

describe("StakeBadge", () => {
  it("renders nothing when stake is zero", () => {
    const { container } = render(<StakeBadge stake={BigInt(0)} />);

    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when stake is negative", () => {
    const { container } = render(<StakeBadge stake={BigInt(-1)} />);

    expect(container.firstChild).toBeNull();
  });

  it("displays the formatted stake amount", () => {
    render(<StakeBadge stake={BigInt(100_000_000)} />);

    expect(screen.getByText(/Staked.*XLM/)).toBeInTheDocument();
  });
});

describe("LifetimeSlashedBadge", () => {
  it("renders nothing when slashed total is zero", () => {
    const { container } = render(<LifetimeSlashedBadge slashedTotal={BigInt(0)} />);

    expect(container.firstChild).toBeNull();
  });

  it("displays the formatted slash amount", () => {
    render(<LifetimeSlashedBadge slashedTotal={BigInt(50_000_000)} />);

    expect(screen.getByText(/Slashed.*XLM/)).toBeInTheDocument();
  });

  it("includes the governance title", () => {
    const { container } = render(<LifetimeSlashedBadge slashedTotal={BigInt(10_000_000)} />);

    expect(container.querySelector("[title]")?.getAttribute("title")).toBe(
      "Lifetime total slashed by registry governance",
    );
  });
});
