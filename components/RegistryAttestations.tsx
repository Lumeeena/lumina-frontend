"use client";

/**
 * Third-party attestations on a registry entry.
 *
 * The list is fetched on demand — the first time the section is expanded —
 * so rows that have no attestations (the common case) pay no RPC cost up
 * front. The pattern mirrors RegistrySlashHistory.
 */

import { useState } from "react";
import type { Attestation } from "@/lib/registry";
import { truncateAddress } from "@/lib/formatters";
import { t } from "@/lib/i18n";

export interface RegistryAttestationsProps {
  contractId: string;
  /** Injected in tests to avoid real RPC calls. */
  readAttestations?: (contractId: string) => Promise<Attestation[]>;
}

export default function RegistryAttestations({
  contractId,
  readAttestations,
}: RegistryAttestationsProps) {
  const [open, setOpen] = useState(false);
  const [attestations, setAttestations] = useState<Attestation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      const fetch =
        readAttestations ??
        (await import("@/lib/registry").then((m) => m.getAttestations));
      setAttestations(await fetch(contractId));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && attestations === null) {
      void load();
    }
  }

  function retry() {
    void load();
  }

  return (
    <>
      <button
        onClick={toggle}
        aria-expanded={open}
        className="mt-2.5 text-[11px] font-bold text-[var(--color-accent-text)] hover:underline underline-offset-2"
      >
        {open
          ? t("registryAttestations.hideAttestations")
          : t("registryAttestations.attestations")}
      </button>
      {open && (
        <div className="mt-2 border-t border-[var(--color-border-default)] pt-2.5">
          {loading ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t("registryAttestations.loading")}
            </p>
          ) : error ? (
            <div>
              <p role="alert" className="text-xs text-[var(--color-error-text)]">
                {t("registryAttestations.couldNotLoad")}
              </p>
              <button
                onClick={retry}
                className="mt-1 text-[11px] font-bold text-[var(--color-accent-text)] hover:underline underline-offset-2"
              >
                {t("registryAttestations.retry")}
              </button>
            </div>
          ) : attestations?.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t("registryAttestations.noAttestations")}
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {attestations?.map((a, i) => (
                <li
                  key={`${a.attester}-${i}`}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="text-xs text-[var(--color-text-primary)] min-w-0">
                    <span
                      className="mono"
                      title={a.attester}
                    >
                      {truncateAddress(a.attester, 6)}
                    </span>
                    {a.label && (
                      <span className="text-[var(--color-text-secondary)]">
                        {" "}
                        · {a.label}
                      </span>
                    )}
                  </span>
                  <span className="mono text-[11px] text-[var(--color-text-muted)] shrink-0">
                    {t("registryAttestations.ledger", {
                      ledger: a.createdAt.toLocaleString(),
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
