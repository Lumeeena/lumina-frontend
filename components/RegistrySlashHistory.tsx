"use client";

import { useState } from "react";
import type { SlashRecord } from "@/lib/registry";
import { formatStroops } from "@/lib/formatters";
import { t } from "@/lib/i18n";

export default function RegistrySlashHistory({
  contractId,
}: {
  contractId: string;
}) {
  const [open, setOpen] = useState(false);
  const [slashes, setSlashes] = useState<SlashRecord[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function loadHistory() {
    setLoading(true);
    setError(false);
    try {
      // Public rows do not ship the Soroban SDK until history is requested.
      const { getSlashes } = await import("@/lib/registry");
      setSlashes(await getSlashes(contractId));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && slashes === null) {
      void loadHistory();
    }
  }

  return (
    <>
      <button
        onClick={toggle}
        aria-expanded={open}
        className="mt-2.5 text-[11px] font-bold text-[var(--color-accent-text)] hover:underline underline-offset-2"
      >
        {open ? t("registrySlashHistory.hideSlashHistory") : t("registrySlashHistory.slashHistory")}
      </button>
      {open && (
        <div className="mt-2 border-t border-[var(--color-border-default)] pt-2.5">
          {loading ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t("registrySlashHistory.loadingSlashHistory")}
            </p>
          ) : error ? (
            <p role="alert" className="text-xs text-[var(--color-error-text)]">
              {t("registrySlashHistory.couldNotReadHistory")}
            </p>
          ) : slashes?.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t("registrySlashHistory.noSlashes")}
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {slashes?.map((slash, i) => (
                <li
                  key={`${slash.slashedAt}-${i}`}
                  className="flex flex-wrap items-baseline justify-between gap-3"
                >
                  <span className="text-xs text-[var(--color-text-primary)] min-w-0">
                    <span className="mono">
                      −{formatStroops(slash.amount)} XLM
                    </span>
                    <span className="text-[var(--color-text-secondary)]">
                      {" "}
                      · {slash.reason}
                    </span>
                  </span>
                  <span className="mono text-[11px] text-[var(--color-text-muted)] shrink-0">
                    {t("registrySlashHistory.ledger", { ledger: slash.slashedAt.toLocaleString() })}
                  </span>
                  {slash.response !== undefined && (
                    <div className="basis-full min-w-0 text-xs">
                      <strong>{t("slashResponse.saved")}</strong>
                      <p className="whitespace-pre-wrap break-words">{slash.response}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
