import type { Metadata } from "next";
import Link from "next/link";
import { routeMetadata } from "@/lib/metadata";
import { GRAPHQL_URL } from "@/lib/graphql";
import { formatXLM, truncateAddress } from "@/lib/formatters";
import BackendUnavailable from "@/components/BackendUnavailable";
import Breadcrumbs from "@/components/Breadcrumbs";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = routeMetadata({
  path: "/accounts/top",
  label: t("accounts.topTitle"),
  description: t("accounts.topDescription"),
});

const PAGE_SIZE = 25;

interface TopAccount {
  address: string;
  balance: string;
  sequence?: string | null;
  lastModifiedLedger?: number | null;
}

interface TopAccountsPage {
  items: TopAccount[];
  pageInfo: { hasNextPage: boolean; cursor: string | null };
}

const th =
  "text-left text-[11px] tracking-[0.06em] uppercase text-[var(--color-text-muted)] px-3 py-2.5 border-b border-[var(--color-border-default)] bg-[var(--color-bg-subtle)]";

async function getTopAccounts(
  cursor?: string,
): Promise<{ page: TopAccountsPage; unavailable: boolean; error?: string }> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `
          query TopAccounts($limit: Int, $cursor: String) {
            topAccounts(limit: $limit, cursor: $cursor) {
              items {
                address
                balance
                sequence
                lastModifiedLedger
              }
              pageInfo {
                hasNextPage
                cursor
              }
            }
          }
        `,
        variables: { limit: PAGE_SIZE, cursor: cursor ?? null },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        page: { items: [], pageInfo: { hasNextPage: false, cursor: null } },
        unavailable: true,
        error: `status ${response.status}`,
      };
    }

    const json = (await response.json()) as {
      data?: { topAccounts?: TopAccountsPage | null };
      errors?: Array<{ message: string }>;
    };

    if (json.errors?.length || !json.data?.topAccounts) {
      return {
        page: { items: [], pageInfo: { hasNextPage: false, cursor: null } },
        unavailable: true,
        error: json.errors?.map((e) => e.message).join("; "),
      };
    }

    return { page: json.data.topAccounts, unavailable: false };
  } catch {
    return {
      page: { items: [], pageInfo: { hasNextPage: false, cursor: null } },
      unavailable: true,
    };
  }
}

function rankFor(index: number, cursor?: string): number {
  // Cursor is opaque; when paging we show position as a simple running index.
  // First page starts at 1. For subsequent pages we derive offset from a
  // base64/number cursor when possible, otherwise fall back to index+1.
  if (!cursor) return index + 1;
  const n = Number(cursor);
  if (Number.isFinite(n) && n >= 0) return n + index + 1;
  try {
    const decoded = Buffer.from(cursor, "base64").toString("utf8");
    const m = Number(decoded);
    if (Number.isFinite(m) && m >= 0) return m + index + 1;
  } catch {
    // ignore
  }
  return index + 1;
}

export default async function TopAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const { cursor } = await searchParams;
  const { page, unavailable } = await getTopAccounts(cursor);
  const { items, pageInfo } = page;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-7 py-12">
      <Breadcrumbs
        items={[
          { label: "Explorer", href: "/explorer" },
          { label: "Accounts", href: "/accounts" },
          { label: "Top accounts" },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-1">
          {t("accounts.topTitle")}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] max-w-2xl">
          {t("accounts.topDescription")}
        </p>
      </div>

      {unavailable ? (
        <BackendUnavailable />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-8 text-center">
          <p className="text-[var(--color-text-muted)] text-sm">
            No account balances indexed yet.
          </p>
        </div>
      ) : (
        <>
          <div
            role="region"
            aria-label="Top accounts by balance"
            tabIndex={0}
            className="rounded-xl border border-[var(--color-border-default)] overflow-x-auto mb-6"
          >
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">
                Stellar accounts ranked by XLM balance
              </caption>
              <thead>
                <tr>
                  <th scope="col" className={th}>Rank</th>
                  <th scope="col" className={th}>Address</th>
                  <th scope="col" className={th}>Balance (XLM)</th>
                  <th scope="col" className={th}>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                {items.map((account, index) => (
                  <tr
                    key={account.address}
                    className="border-b border-[var(--color-bg-overlay)] last:border-0 hover:bg-[var(--color-bg-subtle)] transition-colors"
                  >
                    <td className="py-2.5 px-3 mono text-xs text-[var(--color-text-muted)]">
                      {rankFor(index, cursor)}
                    </td>
                    <td className="py-2.5 px-3">
                      <Link
                        href={`/accounts/${account.address}`}
                        className="mono text-xs font-semibold text-[var(--color-accent-text)] hover:text-[var(--color-accent-text-hover)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-fill)]"
                      >
                        {truncateAddress(account.address, 8)}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 mono text-xs text-[var(--color-text-primary)]">
                      {formatXLM(account.balance)}
                    </td>
                    <td className="py-2.5 px-3 mono text-xs text-[var(--color-text-muted)]">
                      {account.lastModifiedLedger != null
                        ? account.lastModifiedLedger.toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-[var(--color-text-muted)]">
              Showing {items.length} account{items.length !== 1 ? "s" : ""}
            </p>
            <div className="flex gap-3">
              {cursor && (
                <Link
                  href="/accounts/top"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-default)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-raised)] transition-colors"
                >
                  ← First page
                </Link>
              )}
              {pageInfo.hasNextPage && pageInfo.cursor && (
                <Link
                  href={`/accounts/top?cursor=${encodeURIComponent(pageInfo.cursor)}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-accent-fill)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  Next →
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
