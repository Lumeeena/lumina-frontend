import Link from "next/link";
import {
  CATEGORIES,
  CATEGORY_MESSAGE_KEYS,
  type Category,
} from "@/lib/registry";
import { getRegistryProfiles } from "@/app/registry/data";
import { getServerTranslator } from "@/lib/i18n/server";
import RegistryEntryCard from "./RegistryEntryCard";
import RegistryRefresh from "./RegistryRefresh";

export default async function RegistryListing({
  category,
}: {
  category: Category | null;
}) {
  const { t } = await getServerTranslator();
  let profiles;
  try {
    profiles = await getRegistryProfiles();
  } catch {
    return (
      <div role="alert" className="text-sm text-[var(--color-text-secondary)]">
        <p>{t("registry.dataUnavailable")}</p>
        <RegistryRefresh />
      </div>
    );
  }
  const entries = category
    ? profiles.filter((profile) => profile.categories?.includes(category))
    : profiles;
  return (
    <>
      <nav
        className="flex flex-wrap gap-1.5 mb-3.5"
        aria-label={t("registry.filterByCategory")}
      >
        {[null, ...CATEGORIES].map((value) => (
          <Link
            key={value ?? "all"}
            href={value ? `/registry?category=${value}` : "/registry"}
            scroll={false}
            prefetch={false}
            aria-current={category === value ? "page" : undefined}
            className={`text-xs font-bold px-2.5 py-1 rounded-full border transition-colors ${category === value ? "bg-[var(--color-accent-surface)] border-[var(--color-accent-fill)] text-[var(--color-accent-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}
          >
            {value ? t(CATEGORY_MESSAGE_KEYS[value]) : t("registry.all")}
          </Link>
        ))}
      </nav>
      {entries.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">
          {category
            ? t("registry.noActiveContracts", {
                category: t(CATEGORY_MESSAGE_KEYS[category]),
              })
            : t("registry.noContractsYet")}
        </p>
      ) : (
        <div data-testid="registry-list" className="flex flex-col gap-2">
          {entries.map((profile) => (
            <RegistryEntryCard key={profile.contractId} profile={profile} />
          ))}
        </div>
      )}
    </>
  );
}
