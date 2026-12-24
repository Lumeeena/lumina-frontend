import Link from "next/link";
import { CATEGORIES, CATEGORY_LABELS, normalizeTags, type Category } from "@/lib/registry";
import { getRegistryProfiles } from "@/app/registry/data";
import RegistryEntryCard from "./RegistryEntryCard";
import RegistryRefresh from "./RegistryRefresh";

function hrefFor({
  category,
  tag,
}: {
  category: Category | null;
  tag: string | null;
}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  const query = params.toString();
  return query ? `/registry?${query}` : "/registry";
}

export default async function RegistryListing({
  category,
  tag,
}: {
  category: Category | null;
  tag: string | null;
}) {
  let profiles;
  try {
    profiles = await getRegistryProfiles();
  } catch {
    return (
      <div role="alert" className="text-sm text-[var(--color-text-secondary)]">
        <p>Registry data is temporarily unavailable.</p>
        <RegistryRefresh />
      </div>
    );
  }
  const availableTags = normalizeTags(
    profiles.flatMap((profile) => profile.tags ?? []),
  ).sort((a, b) => a.localeCompare(b));
  const activeTag = tag && availableTags.includes(tag) ? tag : null;

  const entries = profiles.filter((profile) => {
    if (category && !profile.categories?.includes(category)) return false;
    if (activeTag && !profile.tags?.includes(activeTag)) return false;
    return true;
  });

  return (
    <>
      <nav
        className="flex flex-wrap gap-1.5 mb-3.5"
        aria-label="Filter by category"
      >
        {[null, ...CATEGORIES].map((value) => (
          <Link
            key={value ?? "all"}
            href={hrefFor({ category: value, tag: activeTag })}
            scroll={false}
            prefetch={false}
            aria-current={category === value ? "page" : undefined}
            className={`text-xs font-bold px-2.5 py-1 rounded-full border transition-colors ${category === value ? "bg-[var(--color-accent-surface)] border-[var(--color-accent-fill)] text-[var(--color-accent-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}
          >
            {value ? CATEGORY_LABELS[value] : "All"}
          </Link>
        ))}
      </nav>

      {availableTags.length > 0 && (
        <nav
          className="flex flex-wrap gap-1.5 mb-3.5"
          aria-label="Filter by tag"
        >
          <Link
            href={hrefFor({ category, tag: null })}
            scroll={false}
            prefetch={false}
            aria-current={activeTag === null ? "page" : undefined}
            className={`text-xs font-bold px-2.5 py-1 rounded-full border transition-colors ${activeTag === null ? "bg-[var(--color-accent-surface)] border-[var(--color-accent-fill)] text-[var(--color-accent-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}
          >
            All tags
          </Link>
          {availableTags.map((value) => (
            <Link
              key={value}
              href={hrefFor({ category, tag: value })}
              scroll={false}
              prefetch={false}
              aria-current={activeTag === value ? "page" : undefined}
              className={`text-xs font-bold px-2.5 py-1 rounded-full border transition-colors ${activeTag === value ? "bg-[var(--color-accent-surface)] border-[var(--color-accent-fill)] text-[var(--color-accent-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}
            >
              #{value}
            </Link>
          ))}
        </nav>
      )}

      {activeTag && !availableTags.includes(activeTag) && (
        <p className="text-xs text-[var(--color-text-muted)] mb-3">
          Tag “{tag}” is not present on active contracts.
        </p>
      )}

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">
          {category && activeTag
            ? `No active ${CATEGORY_LABELS[category]} contracts tagged “${activeTag}”.`
            : category
              ? `No active ${CATEGORY_LABELS[category]} contracts.`
              : activeTag
                ? `No active contracts tagged “${activeTag}”.`
                : "No contracts registered yet."}
        </p>
      ) : (
        <div data-testid="registry-list" className="flex flex-col gap-2">
          {entries.map((profile) => (
            <RegistryEntryCard key={profile.contractId} profile={profile} activeTag={activeTag} />
          ))}
        </div>
      )}
    </>
  );
}
