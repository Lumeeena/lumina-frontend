"use client";

import { useEffect, useId, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { formatStroops } from "@/lib/formatters";
import {
  MAX_RESPONSE_BYTES,
  respondToSlash,
  responseBytes,
} from "@/lib/slashResponse";
import type { TxPhase } from "@/lib/sorobanTx";

interface Props {
  owner: string;
  walletAddress: string;
  contractId: string;
  slashIndex: number;
  response?: string;
  disabled?: boolean;
  respond?: typeof respondToSlash;
  onConfirmed?: (response: string) => void;
}

/** Key by wallet/contract/index at the call site so drafts cannot cross owners. */
export default function SlashResponseForm({
  owner,
  walletAddress,
  contractId,
  slashIndex,
  response,
  disabled,
  respond = respondToSlash,
  onConfirmed,
}: Props) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [confirmed, setConfirmed] = useState<string>();
  const [phase, setPhase] = useState<TxPhase>("idle");
  const [error, setError] = useState("");
  const [fee, setFee] = useState<string>();
  const busy = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const saved = response ?? confirmed;
  if (saved !== undefined)
    return (
      <div className="basis-full min-w-0 text-xs">
        <strong>{t("slashResponse.saved")}</strong>
        <p className="whitespace-pre-wrap break-words">{saved}</p>
      </div>
    );
  if (owner !== walletAddress) return null;
  const pending = phase !== "idle" && phase !== "error" && phase !== "success";
  const valid =
    draft.trim().length > 0 && responseBytes(draft) <= MAX_RESPONSE_BYTES;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current || disabled || !valid || !accepted) return;
    busy.current = true;
    setError("");
    setPhase("building");
    setFee(undefined);
    const submitted = draft;
    try {
      await respond({
        owner,
        contractId,
        slashIndex,
        response: submitted,
        onPhase: (next) => {
          if (mounted.current) setPhase(next);
        },
        onFeeEstimated: (next) => {
          if (mounted.current) setFee(next);
        },
      });
      if (mounted.current) {
        setConfirmed(submitted);
        setPhase("success");
        onConfirmed?.(submitted);
      }
    } catch (failure) {
      if (mounted.current) {
        setError(
          failure instanceof Error
            ? failure.message
            : t("slashResponse.failed"),
        );
        setPhase("error");
      }
    } finally {
      busy.current = false;
    }
  }
  return (
    <form
      onSubmit={submit}
      className="basis-full min-w-0 space-y-2 rounded-lg border border-[var(--color-border-default)] p-3 text-xs"
    >
      <label htmlFor={id} className="block font-semibold">
        {t("slashResponse.label")}
      </label>
      <p id={`${id}-notice`} className="text-[var(--color-text-secondary)]">
        {t("slashResponse.notice")}
      </p>
      <textarea
        id={id}
        aria-describedby={`${id}-notice ${id}-limit`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        disabled={pending || disabled}
        rows={3}
        className="w-full rounded border border-[var(--color-border-default)] bg-[var(--color-bg-base)] p-2 text-[var(--color-text-primary)]"
      />
      <p id={`${id}-limit`}>
        {t("slashResponse.limit", {
          used: responseBytes(draft),
          max: MAX_RESPONSE_BYTES,
        })}
      </p>
      {responseBytes(draft) > MAX_RESPONSE_BYTES && (
        <p role="alert">{t("slashResponse.invalid")}</p>
      )}
      <label className="flex items-start gap-2">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          disabled={pending || disabled}
        />
        {t("slashResponse.acknowledge")}
      </label>
      {fee && (
        <p>{t("slashResponse.fee", { fee: formatStroops(BigInt(fee)) })}</p>
      )}
      {error && (
        <p role="alert" className="text-[var(--color-error-text)]">
          {t("slashResponse.failed")} {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || disabled || !accepted || !valid}
        className="rounded border border-[var(--color-border-default)] px-3 py-2 font-semibold disabled:opacity-50"
      >
        {t("slashResponse.submit")}
      </button>
      {pending && (
        <p role="status">
          {t(
            phase === "awaiting-signature"
              ? "slashResponse.signing"
              : phase === "building"
                ? "slashResponse.building"
                : "slashResponse.confirming",
          )}
        </p>
      )}
    </form>
  );
}
