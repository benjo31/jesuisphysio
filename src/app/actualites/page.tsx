import type { Metadata } from "next";
import Link from "next/link";
import { NewspaperIcon } from "@phosphor-icons/react/dist/ssr";
import { ArticleCard } from "@/components/content/article-card";
import {
  Count,
  FilterGroup,
  FilterLink,
  PERIODS,
  inPeriod,
  parsePeriod,
} from "@/components/content/filters";
import { Container, PageHeader } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { Timeline } from "@/components/ui/timeline";
import { CONTENT_TYPES, type ContentType } from "@/lib/constants";
import { listArticles } from "@/lib/data/articles";
import { listTopics } from "@/lib/data/resources";
import { groupTopics, topicNumber } from "@/lib/topics";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Actualités",
  description:
    "Ce qui vient de se passer dans la physiothérapie romande, publié par les contributeurs et classé par thématique et par type.",
};

type Params = { theme?: string; forme?: string; periode?: string };
type Props = { searchParams: Promise<Params> };

const FORMES = CONTENT_TYPES.map((c) => c.value);

function href(next: Params): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value) params.set(key, value);
  }
  const q = params.toString();
  return q ? `/actualites?${q}#liste` : "/actualites#liste";
}

export default async function ActualitesPage({ searchParams }: Props) {
  const { theme, forme, periode } = await searchParams;
  const [articles, topics] = await Promise.all([listArticles(60), listTopics()]);

  const activeTheme = topics.some((t) => t.slug === theme) ? theme : undefined;
  const activeForme = FORMES.includes(forme as ContentType)
    ? (forme as ContentType)
    : undefined;
  const activePeriod = parsePeriod(periode);
  const state: Params = {
    theme: activeTheme,
    forme: activeForme,
    periode: activePeriod,
  };
  const filtered = Boolean(activeTheme || activeForme || activePeriod);

  // Ordre chronologique (le plus recent d'abord), deja garanti par la requete.
  const shown = articles.filter(
    (a) =>
      (!activeTheme || a.topics.some((t) => t.slug === activeTheme)) &&
      (!activeForme || a.content_type === activeForme) &&
      inPeriod(a.published_at ?? a.created_at, activePeriod),
  );

  const countByTopic = new Map<string, number>();
  for (const a of articles) {
    for (const t of a.topics) {
      countByTopic.set(t.slug, (countByTopic.get(t.slug) ?? 0) + 1);
    }
  }
  const common =
    groupTopics(topics).find((g) => g.group === "communes")?.items ?? [];

  // Sans filtre : la plus recente est mise en avant, comme auparavant.
  const [lead, ...rest] = filtered ? [undefined, ...shown] : shown;

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Actualités"
        lead="Ce qui vient de se passer, publié par les contributeurs, daté et classé par thématique et par type."
        action={
          <Link
            href="/contribuer/actualite"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Proposer une actualité
          </Link>
        }
      />

      <section className="mt-12 grid gap-10 border-t border-[var(--border)] pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="display text-2xl sm:text-3xl">
            Un espace pour informer, échanger et faire avancer la physiothérapie
          </h2>
          <p className="mt-4 text-[var(--muted)] leading-relaxed">
            La plateforme rassemble les professionnels, associations, étudiants,
            chercheurs, décideurs et partenaires de la physiothérapie autour de
            sujets d&apos;actualité, de débats, de ressources et de retours
            d&apos;expérience. Parce que la physiothérapie se construit
            collectivement, chacun peut contribuer à la réflexion et partager
            son expertise.
          </p>
        </div>
        <Timeline />
      </section>

      {articles.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            icon={<NewspaperIcon size={20} />}
            title="Aucune actualité publiée"
            description="Les premières publications arrivent. Vous pouvez déjà proposer un texte : il sera relu avant mise en ligne."
            actionHref="/contribuer/actualite"
            actionLabel="Proposer une actualité"
          />
        </div>
      ) : (
        <>
          {lead ? (
            <Reveal className="mt-12">
              <ArticleCard article={lead} featured />
            </Reveal>
          ) : null}

          <div
            id="liste"
            className="mt-14 grid scroll-mt-24 gap-8 border-t border-[var(--border)] pt-12 lg:grid-cols-[260px_1fr] lg:gap-12"
          >
            <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
              <FilterGroup label="Thématique" open>
                <FilterLink
                  href={href({ ...state, theme: undefined })}
                  active={!activeTheme}
                >
                  Toutes
                  <Count value={articles.length} />
                </FilterLink>
                {common.map((topic) => (
                  <FilterLink
                    key={topic.id}
                    href={href({ ...state, theme: topic.slug })}
                    active={activeTheme === topic.slug}
                  >
                    <span className="flex gap-2">
                      <span className="data w-5 shrink-0 text-[var(--muted)]">
                        {topicNumber(topic)}
                      </span>
                      {topic.name}
                    </span>
                    <Count value={countByTopic.get(topic.slug) ?? 0} />
                  </FilterLink>
                ))}
              </FilterGroup>

              <FilterGroup label="Type de contenu" open={Boolean(activeForme)}>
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
            </aside>

            <div>
              <p className="data flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--muted)]">
                <span>
                  {shown.length}{" "}
                  {shown.length > 1 ? "actualités" : "actualité"}
                </span>
                {filtered ? (
                  <Link
                    href="/actualites#liste"
                    className="text-sm text-[var(--accent)] underline underline-offset-4"
                  >
                    Réinitialiser
                  </Link>
                ) : null}
              </p>

              {rest.length === 0 ? (
                filtered ? (
                  <div className="mt-6">
                    <EmptyState
                      icon={<NewspaperIcon size={20} />}
                      title="Rien dans cette sélection"
                      description="Essayez une autre thématique, un autre type ou une autre période."
                      actionHref="/contribuer/actualite"
                      actionLabel="Proposer une actualité"
                    />
                  </div>
                ) : null
              ) : (
                <div className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                  {rest.map((article, i) =>
                    article ? (
                      <Reveal key={article.id} delay={Math.min(i, 6) * 0.04}>
                        <ArticleCard article={article} />
                      </Reveal>
                    ) : null,
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
