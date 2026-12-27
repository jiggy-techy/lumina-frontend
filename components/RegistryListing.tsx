import Link from "next/link";
import {
  CATEGORIES,
  CATEGORY_MESSAGE_KEYS,
  normalizeTags,
  type Category,
} from "@/lib/registry";
import { getRegistryProfiles } from "@/app/registry/data";
import { getServerTranslator } from "@/lib/i18n/server";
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
        aria-label={t("registry.filterByCategory")}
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
            {value ? t(CATEGORY_MESSAGE_KEYS[value]) : t("registry.all")}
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
            ? t("registry.noActiveContractsTagged", {
                category: t(CATEGORY_MESSAGE_KEYS[category]),
                tag: activeTag,
                defaultValue: `No active ${t(CATEGORY_MESSAGE_KEYS[category])} contracts tagged “${activeTag}”.`,
              })
            : category
              ? t("registry.noActiveContracts", {
                  category: t(CATEGORY_MESSAGE_KEYS[category]),
                })
              : activeTag
                ? t("registry.noContractsTagged", {
                    tag: activeTag,
                    defaultValue: `No active contracts tagged “${activeTag}”.`,
                  })
                : t("registry.noContractsYet")}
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
