import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpenIcon } from "@phosphor-icons/react/dist/ssr";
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
import { groupTopics } from "@/lib/topics";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Ressources",
  description:
    "Documents, vidéos et liens de référence sur la réforme tarifaire de la physiothérapie, classés par thématique.",
};

type Props = {
  searchParams: Promise<{ theme?: string; type?: string; forme?: string }>;
};

const KINDS = Object.keys(RESOURCE_KIND_LABEL) as ResourceKind[];
const FORMES = CONTENT_TYPES.map((c) => c.value);

function href(next: {
  theme?: string;
  type?: string;
  forme?: string;
}): string {
  const params = new URLSearchParams();
  if (next.theme) params.set("theme", next.theme);
  if (next.type) params.set("type", next.type);
  if (next.forme) params.set("forme", next.forme);
  const q = params.toString();
  return q ? `/ressources?${q}` : "/ressources";
}

export default async function RessourcesPage({ searchParams }: Props) {
  const { theme, type, forme } = await searchParams;
  const [topics, all] = await Promise.all([listTopics(), listResources({ limit: 200 })]);

  const activeKind = KINDS.includes(type as ResourceKind)
    ? (type as ResourceKind)
    : undefined;
  const activeTheme = topics.some((t) => t.slug === theme) ? theme : undefined;
  const activeForme = FORMES.includes(forme as ContentType)
    ? (forme as ContentType)
    : undefined;

  const shown = all.filter(
    (r) =>
      (!activeTheme || r.topics.some((t) => t.slug === activeTheme)) &&
      (!activeKind || r.kind === activeKind) &&
      (!activeForme || r.content_type === activeForme),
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

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Ressources"
        lead="Documents officiels, analyses, vidéos et supports de campagne. Chacun peut en déposer un : il est relu avant publication."
        action={
          <Link
            href="/contribuer/ressource"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Déposer une ressource
          </Link>
        }
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <FilterGroup label="Thématique">
            <FilterLink
              href={href({ type, forme })}
              active={!activeTheme}
            >
              Toutes
              <Count value={all.length} />
            </FilterLink>
            {groups.map((group) => (
              <div key={group.group} className="lg:mt-2">
                <p className="mt-2 hidden px-0 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] lg:block">
                  {group.label}
                </p>
                {group.items.map((topic) => (
                  <FilterLink
                    key={topic.id}
                    href={href({ theme: topic.slug, type, forme })}
                    active={activeTheme === topic.slug}
                  >
                    {topic.name}
                    <Count value={countByTopic.get(topic.slug) ?? 0} />
                  </FilterLink>
                ))}
              </div>
            ))}
          </FilterGroup>

          <FilterGroup label="Type de contenu" className="mt-8">
            <FilterLink
              href={href({ theme, type })}
              active={!activeForme}
            >
              Tous
            </FilterLink>
            {CONTENT_TYPES.map((c) => (
              <FilterLink
                key={c.value}
                href={href({ theme, type, forme: c.value })}
                active={activeForme === c.value}
              >
                {c.label}
              </FilterLink>
            ))}
          </FilterGroup>

          <FilterGroup label="Format" className="mt-8">
            <FilterLink href={href({ theme, forme })} active={!activeKind}>
              Tous
            </FilterLink>
            {KINDS.map((kind) => (
              <FilterLink
                key={kind}
                href={href({ theme, type: kind, forme })}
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
                  ? "La bibliothèque se construit avec vous. Déposez un PDF, une vidéo ou un lien utile à la compréhension de la réforme."
                  : "Essayez une autre thématique ou un autre format, ou proposez la ressource qui manque."
              }
              actionHref="/contribuer/ressource"
              actionLabel="Déposer une ressource"
            />
          ) : (
            <>
              <p className="data text-[var(--muted)]">
                {shown.length} {shown.length > 1 ? "ressources" : "ressource"}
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

function FilterGroup({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="kicker">{label}</p>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
        {children}
      </div>
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`flex shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-[var(--border)] lg:px-0 lg:py-2.5 ${
        active
          ? "border-[var(--accent)] text-[var(--accent)] lg:font-semibold"
          : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] lg:border-[var(--border)]"
      }`}
    >
      {children}
    </Link>
  );
}

function Count({ value }: { value: number }) {
  return <span className="data text-[var(--muted)]">{value}</span>;
}
