"use client";

/**
 * Tells a reader whether a registry entry has been replaced.
 *
 * An owner can point an old registration at its successor with
 * `set_superseded_by`; without this notice the old entry looks current. The
 * read happens on mount, because the whole point is that the reader sees it
 * without asking.
 */
import { useEffect, useState } from "react";
import ContractLink from "./ContractLink";
import { t } from "@/lib/i18n";

type SupersessionResult =
  | { status: "current" }
  | { status: "superseded"; replacement: string }
  | { status: "unavailable" }
  | { status: "error" };

type SupersessionState = SupersessionResult | { status: "loading" };

async function readSupersession(
  contractId: string,
): Promise<SupersessionResult> {
  try {
    // Rows do not ship the Soroban SDK until they mount.
    const { getSupersededBy } = await import("@/lib/registry");
    const replacement = await getSupersededBy(contractId);
    return replacement
      ? { status: "superseded", replacement }
      : { status: "current" };
  } catch (error) {
    return error instanceof Error &&
      error.name === "RegistryFeatureUnavailableError"
      ? { status: "unavailable" }
      : { status: "error" };
  }
}

export default function RegistrySupersededNotice({
  contractId,
}: {
  contractId: string;
}) {
  // The result remembers which entry and which attempt it answers, so a new
  // contract ID or a retry shows "loading" until its own read lands.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    contractId: string;
    attempt: number;
    value: SupersessionResult;
  } | null>(null);

  useEffect(() => {
    let active = true;
    void readSupersession(contractId).then((value) => {
      if (active) setResult({ contractId, attempt, value });
    });
    return () => {
      active = false;
    };
  }, [contractId, attempt]);

  const state: SupersessionState =
    result && result.contractId === contractId && result.attempt === attempt
      ? result.value
      : { status: "loading" };

  if (state.status === "loading") {
    return (
      <p
        role="status"
        className="mt-2 text-[11px] text-[var(--color-text-muted)]"
      >
        {t("registrySupersededNotice.checking")}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <p
        role="alert"
        className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[var(--color-error-text)]"
      >
        {t("registrySupersededNotice.couldNotRead")}
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="font-bold text-[var(--color-accent-text)] hover:underline underline-offset-2"
        >
          {t("registrySupersededNotice.retry")}
        </button>
      </p>
    );
  }

  if (state.status === "superseded") {
    return (
      <div
        role="note"
        aria-label={t("registrySupersededNotice.superseded")}
        className="mt-2 flex flex-wrap items-center gap-1.5 rounded-md border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-2 py-1 text-[11px] text-[var(--color-warning-text)]"
      >
        <span className="font-bold">
          {t("registrySupersededNotice.superseded")}
        </span>
        <span>· {t("registrySupersededNotice.replacedBy")}</span>
        <ContractLink
          contractId={state.replacement}
          truncate={5}
          className="text-[11px]"
        />
      </div>
    );
  }

  return (
    <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">
      {state.status === "unavailable"
        ? t("registrySupersededNotice.unavailable")
        : t("registrySupersededNotice.current")}
    </p>
  );
}
