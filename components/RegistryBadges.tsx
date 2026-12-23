/**
 * Reputation badges for registry entries: verified status, staked amount and
 * lifetime slashed total.
 *
 * Shared between the public registry list and the owner dashboard so the same
 * signal reads the same way everywhere it appears.
 *
 * The badges state facts, not verdicts: a slash is governance-recorded
 * history, shown with its amount rather than any judgement of what it means.
 * Verified is an icon *and* text, never colour alone, so it survives
 * greyscale and colour-blind reading.
 */
import { BadgeCheck, Coins, History } from 'lucide-react';
import { formatStroops } from '@/lib/formatters';
import { t } from '@/lib/i18n';

function Badge({ icon, label, title }: { icon: React.ReactNode; label: string; title: string }) {
  return (
    <span
      title={title}
      className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-bg-raised)] text-[var(--color-text-secondary)]"
    >
      {icon}
      {label}
    </span>
  );
}

/** Governance-attested status. Icon + text, distinct without colour alone. */
export function VerifiedBadge() {
  const attested = t("registryBadges.attested");
  return (
    <Badge
      // `role="img"` is explicit because an `<svg>` with a label but no role is
      // not reliably announced, and this icon is the part that disappears in
      // greyscale — it needs to carry the same words for anyone who cannot see
      // it.
      icon={
        <BadgeCheck
          className="w-3 h-3 text-[var(--color-accent-text)]"
          role="img"
          aria-label={attested}
        />
      }
      label={t("registryBadges.verified")}
      title={attested}
    />
  );
}

/** Current stake, when the registration has posted collateral. */
export function StakeBadge({ stake }: { stake: bigint }) {
  // BigInt literals need an ES2020 target; this project builds for ES2017.
  if (stake <= BigInt(0)) return null;
  return (
    <Badge
      icon={<Coins className="w-3 h-3" aria-hidden="true" />}
      label={t("registryBadges.staked", { amount: formatStroops(stake) })}
      title={t("registryBadges.stakeTitle")}
    />
  );
}

/** Lifetime total slashed, when any slash has landed. */
export function LifetimeSlashedBadge({ slashedTotal }: { slashedTotal: bigint }) {
  if (slashedTotal <= BigInt(0)) return null;
  return (
    <Badge
      icon={<History className="w-3 h-3" aria-hidden="true" />}
      label={t("registryBadges.slashed", { amount: formatStroops(slashedTotal) })}
      title={t("registryBadges.slashedTitle")}
    />
  );
}
