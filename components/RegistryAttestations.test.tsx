// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { Attestation } from "@/lib/registry";

vi.mock("@/lib/i18n", () => ({
  t: (key: string, values?: Record<string, string | number>) => {
    if (values) {
      return Object.entries(values).reduce(
        (s, [k, v]) => s.replace(`{${k}}`, String(v)),
        key,
      );
    }
    return key;
  },
}));

vi.mock("@/lib/formatters", () => ({
  truncateAddress: (addr: string, _n: number) => addr.slice(0, 6) + "…",
}));

import RegistryAttestations from "./RegistryAttestations";

afterEach(cleanup);

const CONTRACT_ID = "CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ";

function makeAttestation(overrides: Partial<Attestation> = {}): Attestation {
  return {
    attester: "GABC1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF12345",
    label: "audited",
    createdAt: 1000,
    ...overrides,
  };
}

describe("RegistryAttestations", () => {
  it("renders a collapsed toggle button initially", () => {
    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={() => Promise.resolve([])}
      />,
    );

    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn.textContent).toBe("registryAttestations.attestations");
  });

  it("shows loading state while fetching", async () => {
    let resolve!: (v: Attestation[]) => void;
    const pending = new Promise<Attestation[]>((r) => { resolve = r; });

    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={() => pending}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(
      await screen.findByText("registryAttestations.loading"),
    ).toBeInTheDocument();

    resolve([]);
  });

  it("shows empty state when there are no attestations", async () => {
    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={() => Promise.resolve([])}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(
      await screen.findByText("registryAttestations.noAttestations"),
    ).toBeInTheDocument();
  });

  it("renders a list of attestations", async () => {
    const attestations = [
      makeAttestation({ label: "audited by acme", createdAt: 500 }),
      makeAttestation({
        attester: "GBCD5678901234ABCDEF5678901234ABCDEF5678901234ABCDEF5678",
        label: "used in production",
        createdAt: 600,
      }),
    ];

    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={() => Promise.resolve(attestations)}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(await screen.findByText("· audited by acme")).toBeInTheDocument();
    expect(screen.getByText("· used in production")).toBeInTheDocument();
  });

  it("shows an error state and retry button when the fetch fails", async () => {
    const failOnce = vi
      .fn()
      .mockRejectedValueOnce(new Error("rpc error"))
      .mockResolvedValueOnce([]);

    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={failOnce}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /attestations/i }));

    expect(
      await screen.findByText("registryAttestations.couldNotLoad"),
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", {
      name: "registryAttestations.retry",
    });
    fireEvent.click(retryBtn);

    expect(
      await screen.findByText("registryAttestations.noAttestations"),
    ).toBeInTheDocument();
  });

  it("changes the toggle label to hide when expanded", async () => {
    render(
      <RegistryAttestations
        contractId={CONTRACT_ID}
        readAttestations={() => Promise.resolve([])}
      />,
    );

    const btn = screen.getByRole("button");
    fireEvent.click(btn);

    await screen.findByText("registryAttestations.noAttestations");

    expect(btn.textContent).toBe("registryAttestations.hideAttestations");
    expect(btn).toHaveAttribute("aria-expanded", "true");
  });
});
