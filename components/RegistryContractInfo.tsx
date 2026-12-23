"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CopyAddressButton from "@/components/CopyAddressButton";
import {
  checkRegistryVersion,
  EXPECTED_REGISTRY_VERSION,
  getRegistryConfig,
  getRegistryVersion,
  isRegistryPaused,
  NETWORK_PASSPHRASE,
  REGISTRY_CONTRACT_ID,
  type RegistryConfig,
} from "@/lib/registry";
import { formatStroops, truncateAddress } from "@/lib/formatters";
import { DEFAULT_NETWORK, networkForPassphrase, withNetwork } from "@/lib/network";
import { t } from "@/lib/i18n";

export interface RegistryContractInfoProps {
  contractId?: string;
  passphrase?: string;
  /** Reads the deployed build number; injected so tests need no RPC. */
  readVersion?: () => Promise<number>;
  /** Reads registry config; injected so tests need no RPC. */
  readConfig?: () => Promise<RegistryConfig>;
  /** Reads pause state; injected so tests need no RPC. */
  readPaused?: () => Promise<boolean>;
}

/**
 * Which registry this page is talking to: its address, the network it is on,
 * a link to the contract inspector, and a warning when the deployed build is
 * not the one this frontend targets.
 */
export default function RegistryContractInfo({
  contractId = REGISTRY_CONTRACT_ID,
  passphrase = NETWORK_PASSPHRASE,
  readVersion = getRegistryVersion,
  readConfig = getRegistryConfig,
  readPaused = isRegistryPaused,
}: RegistryContractInfoProps) {
  const [versionWarning, setVersionWarning] = useState<string | null>(null);
  const [config, setConfig] = useState<RegistryConfig | null>(null);
  const [configError, setConfigError] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const network = networkForPassphrase(passphrase);

  useEffect(() => {
    let cancelled = false;
    readVersion().then(
      (onChain) => {
        const status = checkRegistryVersion(onChain);
        if (cancelled || status.status === "match") return;
        setVersionWarning(
          t("registry.versionMismatch", {
            onChain,
            expected: EXPECTED_REGISTRY_VERSION,
          }),
        );
      },
      () => {
        if (!cancelled) {
          setVersionWarning(
            t("registry.versionMissing", {
              expected: EXPECTED_REGISTRY_VERSION,
            }),
          );
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [readVersion]);

  useEffect(() => {
    let cancelled = false;
    readConfig().then(
      (value) => {
        if (!cancelled) setConfig(value);
      },
      () => {
        if (!cancelled) setConfigError(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [readConfig]);

  useEffect(() => {
    let cancelled = false;
    readPaused().then(
      (value) => {
        if (!cancelled) setPaused(value);
      },
      () => {
        // If pause state cannot be read, do not block the page; the contract
        // remains the source of truth.
      },
    );
    return () => {
      cancelled = true;
    };
  }, [readPaused]);

  return (
    <section
      aria-labelledby="registry-contract-heading"
      className="border border-[var(--color-border-default)] rounded-[10px] p-4 mb-8 bg-[var(--color-bg-subtle)] text-sm"
    >
      <h2
        id="registry-contract-heading"
        className="font-bold text-[var(--color-text-primary)] mb-2"
      >
        {t("registry.contractInfoTitle")}
      </h2>
      <p className="text-[var(--color-text-muted)] mb-2">
        {t("registry.networkLabel", {
          network: network ? network.label : t("registry.unknownNetwork"),
        })}
      </p>
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <code className="mono break-all text-[var(--color-text-primary)]">
          {contractId}
        </code>
        <CopyAddressButton address={contractId} />
      </div>
      <Link
        href={withNetwork(`/contracts/${contractId}`, network?.id ?? DEFAULT_NETWORK)}
        className="text-[var(--color-accent-text)] hover:underline"
      >
        {t("registry.openInspector")}
      </Link>
      {versionWarning && (
        <p role="alert" className="mt-3 text-[var(--color-error-text)]">
          {versionWarning}
        </p>
      )}
      {paused && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-lg border border-[var(--color-warning-border,#f59e0b)] bg-[var(--color-warning-bg,#fffbeb)] px-3 py-2 text-[var(--color-warning-text,#92400e)]"
        >
          {t("registry.pauseBanner")}
        </p>
      )}

      <div className="mt-4 border-t border-[var(--color-border-default)] pt-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--color-text-muted)] mb-2">
          {t("registry.configTitle")}
        </h3>
        {config ? (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.admin")}</dt>
              <dd className="mono text-[var(--color-text-primary)] break-all" title={config.admin}>
                {truncateAddress(config.admin, 8)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.feeReceiver")}</dt>
              <dd className="mono text-[var(--color-text-primary)] break-all" title={config.feeReceiver}>
                {truncateAddress(config.feeReceiver, 8)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.registerFee")}</dt>
              <dd className="mono text-[var(--color-text-primary)]">
                {formatStroops(config.registerFee)} XLM
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.minimumStake")}</dt>
              <dd className="mono text-[var(--color-text-primary)]">
                {formatStroops(config.minStake)} XLM
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.slashTimelock")}</dt>
              <dd className="mono text-[var(--color-text-primary)]">
                {t("registry.ledgers", {
                  count: config.slashTimelockLedgers.toLocaleString(),
                })}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">{t("registry.writesPaused")}</dt>
              <dd className="text-[var(--color-text-primary)]">
                {paused == null
                  ? t("registry.unknown")
                  : paused
                    ? t("registry.yes")
                    : t("registry.no")}
              </dd>
            </div>
          </dl>
        ) : configError ? (
          <p className="text-xs text-[var(--color-text-muted)]">
            {t("registry.configUnavailable")}
          </p>
        ) : (
          <p className="text-xs text-[var(--color-text-muted)]">
            {t("registry.configLoading")}
          </p>
        )}
      </div>
    </section>
  );
}
