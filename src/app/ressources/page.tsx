import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpenIcon } from "@phosphor-icons/react/dist/ssr";
import {
  Count,
  FilterGroup,
  FilterLink,
  PERIODS,
  SearchBox,
  inPeriod,
  normalize,
  parsePeriod,
} from "@/components/content/filters";
import { ResourceCard } from "@/components/content/resource-card";
import { Container, PageHeader } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import {
  CONTENT_TYPES,
  RESOURCE_KIND_LABEL,
  type ContentType,
  type ResourceKind,
} from "@/lib/constants";
import { listResources, listTopics } from "@/lib/data/resources";
import { groupTopics, topicNumber } from "@/lib/topics";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Ressources",
  description:
    "Documents, données, analyses et outils utiles au-delà de leur date de publication, classés selon les treize thématiques communes.",
};

type Params = {
  q?: string;
  theme?: string;
  type?: string;
  forme?: string;
  periode?: string;
};

type Props = { searchParams: Promise<Params> };

const KINDS = Object.keys(RESOURCE_KIND_LABEL) as ResourceKind[];
const FORMES = CONTENT_TYPES.map((c) => c.value);

function href(next: Params): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value) params.set(key, value);
  }
  const q = params.toString();
  return q ? `/ressources?${q}` : "/ressources";
}

export default async function RessourcesPage({ searchParams }: Props) {
  const { q, theme, type, forme, periode } = await searchParams;
  const [topics, all] = await Promise.all([
    listTopics(),
    listResources({ limit: 200 }),
  ]);

  const query = q?.trim() ? q.trim() : undefined;
  const activeKind = KINDS.includes(type as ResourceKind)
    ? (type as ResourceKind)
    : undefined;
  const activeTheme = topics.some((t) => t.slug === theme) ? theme : undefined;
  const activeForme = FORMES.includes(forme as ContentType)
    ? (forme as ContentType)
    : undefined;
  const activePeriod = parsePeriod(periode);
  const state: Params = {
    q: query,
    theme: activeTheme,
    type: activeKind,
    forme: activeForme,
    periode: activePeriod,
  };

  const needle = query ? normalize(query) : null;
  const shown = all.filter(
    (r) =>
      (!needle ||
        normalize(
          [r.title, r.description ?? "", ...r.topics.map((t) => t.name)].join(
            " ",
          ),
        ).includes(needle)) &&
      (!activeTheme || r.topics.some((t) => t.slug === activeTheme)) &&
      (!activeKind || r.kind === activeKind) &&
      (!activeForme || r.content_type === activeForme) &&
      inPeriod(r.published_at ?? r.created_at, activePeriod),
  );

  const countByTopic = new Map<string, number>();
  const countByKind = new Map<string, number>();
  for (const r of all) {
    for (const t of r.topics) {
      countByTopic.set(t.slug, (countByTopic.get(t.slug) ?? 0) + 1);
    }
    countByKind.set(r.kind, (countByKind.get(r.kind) ?? 0) + 1);
  }

  const groups = groupTopics(topics);
  const filtered = Boolean(
    query || activeTheme || activeKind || activeForme || activePeriod,
  );

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Ressources"
        lead="Documents officiels, études, analyses et outils à retrouver au-delà de leur date de publication. Chacun peut en déposer un : il est relu avant publication."
        action={
          <Link
            href="/contribuer/ressource"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Déposer une ressource
          </Link>
        }
      />

      <div className="mt-10 max-w-2xl">
        <SearchBox
          action="/ressources"
          value={query}
          keep={{ theme: activeTheme, type: activeKind, forme: activeForme, periode: activePeriod }}
          placeholder="Rechercher une ressource"
        />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <FilterGroup label="Thématique" open>
            <FilterLink
              href={href({ ...state, theme: undefined })}
              active={!activeTheme}
            >
              Toutes
              <Count value={all.length} />
            </FilterLink>
            {groups.map((group) => (
              <div key={group.group} className="contents lg:block">
                {groups.length > 1 ? (
                  <p className="mt-2 hidden py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] lg:block">
                    {group.label}
                  </p>
                ) : null}
                {group.items.map((topic) => {
                  const n = topicNumber(topic);
                  return (
                    <FilterLink
                      key={topic.id}
                      href={href({ ...state, theme: topic.slug })}
                      active={activeTheme === topic.slug}
                    >
                      <span className="flex gap-2">
                        {n ? (
                          <span className="data w-5 shrink-0 text-[var(--muted)]">
                            {n}
                          </span>
                        ) : null}
                        {topic.name}
                      </span>
                      <Count value={countByTopic.get(topic.slug) ?? 0} />
                    </FilterLink>
                  );
                })}
              </div>
            ))}
          </FilterGroup>

          <FilterGroup label="Type de ressource" open={Boolean(activeForme)}>
            <FilterLink
              href={href({ ...state, forme: undefined })}
              active={!activeForme}
            >
              Tous
            </FilterLink>
            {CONTENT_TYPES.map((c) => (
              <FilterLink
                key={c.value}
                href={href({ ...state, forme: c.value })}
                active={activeForme === c.value}
              >
                {c.label}
              </FilterLink>
            ))}
          </FilterGroup>

          <FilterGroup label="Date" open={Boolean(activePeriod)}>
            <FilterLink
              href={href({ ...state, periode: undefined })}
              active={!activePeriod}
            >
              Toutes
            </FilterLink>
            {PERIODS.map((p) => (
              <FilterLink
                key={p.value}
                href={href({ ...state, periode: p.value })}
                active={activePeriod === p.value}
              >
                {p.label}
              </FilterLink>
            ))}
          </FilterGroup>

          <FilterGroup label="Format" open={Boolean(activeKind)}>
            <FilterLink
              href={href({ ...state, type: undefined })}
              active={!activeKind}
            >
              Tous
            </FilterLink>
            {KINDS.map((kind) => (
              <FilterLink
                key={kind}
                href={href({ ...state, type: kind })}
                active={activeKind === kind}
              >
                {RESOURCE_KIND_LABEL[kind]}
                <Count value={countByKind.get(kind) ?? 0} />
              </FilterLink>
            ))}
          </FilterGroup>
        </aside>

        <div>
          {shown.length === 0 ? (
            <EmptyState
              icon={<FolderOpenIcon size={20} />}
              title={
                all.length === 0
                  ? "Aucune ressource pour l'instant"
                  : "Rien dans cette sélection"
              }
              description={
                all.length === 0
                  ? "La bibliothèque se construit avec vous. Déposez un document, une étude ou un outil utile à la profession."
                  : "Essayez une autre recherche ou un autre filtre, ou proposez la ressource qui manque."
              }
              actionHref="/contribuer/ressource"
              actionLabel="Déposer une ressource"
            />
          ) : (
            <>
              <p className="data flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--muted)]">
                <span>
                  {shown.length}{" "}
                  {shown.length > 1 ? "ressources" : "ressource"}
                  {query ? ` pour « ${query} »` : ""}
                </span>
                {filtered ? (
                  <Link
                    href="/ressources"
                    scroll={false}
                    className="text-sm text-[var(--accent)] underline underline-offset-4"
                  >
                    Réinitialiser
                  </Link>
                ) : null}
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {shown.map((resource, i) => (
                  <Reveal key={resource.id} delay={Math.min(i, 6) * 0.04}>
                    <ResourceCard resource={resource} />
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
