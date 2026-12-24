/**
 * One entry in the public "Recently Registered" list.
 *
 * The entry arrives with its reputation attached (the registry page reads
 * `get_active_profiles`, one call for the whole list rather than a reputation
 * read per row). The slash *history* — reasons and ledgers — is a separate
 * per-contract read, so it is fetched the first time the section is expanded
 * rather than for every row up front. Whether the entry has been superseded is
 * read on mount, so a replaced entry never looks current.
 */
import type { RegistryProfile } from '@/lib/registry';
import RegistrySlashHistory from './RegistrySlashHistory';
import RegistrySupersededNotice from './RegistrySupersededNotice';
import { CATEGORY_LABELS } from '@/lib/registry';
import { LifetimeSlashedBadge, StakeBadge, VerifiedBadge } from './RegistryBadges';
import ContractLink from './ContractLink';
import { t } from '@/lib/i18n';

export interface RegistryEntryCardProps {
  profile: RegistryProfile;
  activeTag?: string | null;
}

export default function RegistryEntryCard({ profile, activeTag = null }: RegistryEntryCardProps) {
  const { reputation } = profile;

  return (
    <div className="min-h-36 border border-[var(--color-border-default)] rounded-[10px] p-3.5 px-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-bold text-sm text-[var(--color-text-primary)]">
          {profile.name}
        </span>
        <ContractLink
          contractId={profile.contractId}
          truncate={5}
          className="text-[11px]"
        />
      </div>
      <p className="text-xs text-[var(--color-text-secondary)] m-0">
        {profile.description}
      </p>
      <RegistrySupersededNotice contractId={profile.contractId} />
      {profile.categories && profile.categories.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 mt-2 list-none p-0 m-0" aria-label={t("registryEntryCard.categories")}>
          {profile.categories.map(category => (
            <li
              key={category}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-accent-surface)] text-[var(--color-accent-text)]"
            >
              {CATEGORY_LABELS[category]}
            </li>
          ))}
        </ul>
      )}
      {profile.tags && profile.tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 mt-2 list-none p-0 m-0" aria-label={t("registryEntryCard.tags")}>
          {profile.tags.map((tag) => {
            const selected = activeTag === tag;
            return (
              <li key={tag}>
                <a
                  href={`/registry?tag=${encodeURIComponent(tag)}`}
                  aria-current={selected ? "true" : undefined}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${selected ? "bg-[var(--color-accent-surface)] border-[var(--color-accent-fill)] text-[var(--color-accent-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}
                >
                  #{tag}
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
        {reputation.verified && <VerifiedBadge />}
        <StakeBadge stake={reputation.stake} />
        <LifetimeSlashedBadge slashedTotal={reputation.slashedTotal} />
      </div>

      <RegistrySlashHistory contractId={profile.contractId} />
    </div>
  );
}
