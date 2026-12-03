import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { KindBadge } from "@/components/ui/badges";
import { listRecentResources, topicsById } from "@/lib/data/resources";
import { formatShortDate } from "@/lib/format";

/**
 * Documents visibles depuis une page de debat. Si le debat porte des
 * etiquettes, on remonte d'abord les ressources qui en partagent au moins une
 * (recouvrement de `topic_ids`) ; sinon on retombe sur les derniers depots.
 */
export async function ResourcesAside({
  limit = 5,
  topicIds = [],
}: {
  limit?: number;
  topicIds?: string[];
}) {
  // On charge un lot large puis on trie par recouvrement en JS : cela evite un
  // filtre PostgREST sur tableau et colle au pattern de la page ressources.
  const pool = await listRecentResources(40);
  if (pool.length === 0) return null;

  const wanted = new Set(topicIds);
  const scoped =
    wanted.size > 0
      ? pool.filter((r) => (r.topic_ids ?? []).some((id) => wanted.has(id)))
      : [];

  const resources = (scoped.length > 0 ? scoped : pool).slice(0, limit);
  if (resources.length === 0) return null;

  const byId = wanted.size > 0 ? await topicsById() : null;
  const primary =
    byId && topicIds.length > 0 ? byId.get(topicIds[0])?.name ?? null : null;
  const isScoped = scoped.length > 0 && Boolean(primary);

  return (
    <aside className="rounded-card bg-[var(--surface-secondary)] p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="display-md text-base">
          {isScoped ? `Ressources · ${primary}` : "Pour se documenter"}
        </h2>
        <Link
          href="/ressources"
          className="text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          Tout voir
        </Link>
      </div>

      <ul className="mt-4 divide-y divide-[var(--separator)]">
        {resources.map((resource) => (
          <li key={resource.id} className="py-3 first:pt-0 last:pb-0">
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer noopener"
              className="group block"
            >
              <div className="flex items-center gap-2">
                <KindBadge kind={resource.kind} />
                {resource.topics[0] ? (
                  <span className="kicker">{resource.topics[0].name}</span>
                ) : null}
              </div>
              <p className="mt-1.5 text-sm font-medium leading-snug transition-colors group-hover:text-[var(--accent)]">
                {resource.title}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {formatShortDate(resource.published_at ?? resource.created_at)}
              </p>
            </a>
          </li>
        ))}
      </ul>

      <Link
        href="/contribuer/ressource"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]"
      >
        Déposer un document
        <ArrowRightIcon size={14} weight="bold" />
      </Link>
    </aside>
  );
}
