import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { ArgumentForm } from "@/components/debate/argument-form";
import { ArgumentList } from "@/components/debate/argument-list";
import { ResourcesAside } from "@/components/debate/resources-aside";
import { RelatedColumn } from "@/components/content/related-column";
import { SpaceBadge, StatusBadge, ThemeChips } from "@/components/ui/badges";
import { Container } from "@/components/ui/container";
import { ShareRow } from "@/components/ui/share-row";
import { VotePanel } from "@/components/debate/vote-panel";
import { getSession } from "@/lib/auth";
import {
  domainOfSpace,
  getSpace,
  isDebateClosed,
  type DebateSpace,
} from "@/lib/constants";
import { listArticles } from "@/lib/data/articles";
import { topicsById } from "@/lib/data/resources";
import { related } from "@/lib/related";
import { resolveTopics } from "@/lib/topics";
import {
  getDebate,
  getDebateAuthor,
  getMyVote,
  listComments,
  listDebates,
} from "@/lib/data/debates";
import { byline, formatDate, professionLabel } from "@/lib/format";

export const revalidate = 30;

type Props = { params: Promise<{ espace: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { espace, slug } = await params;
  const space = getSpace(espace);
  if (!space) return { title: "Débat introuvable" };

  const debate = await getDebate(espace as DebateSpace, slug);
  if (!debate) return { title: "Débat introuvable" };

  return {
    title: debate.question,
    description: debate.context ?? space.description,
    openGraph: {
      title: debate.question,
      description: debate.context ?? space.description,
      images: debate.cover_url ? [debate.cover_url] : undefined,
    },
  };
}

export default async function DebatPage({ params }: Props) {
  const { espace, slug } = await params;
  const space = getSpace(espace);
  if (!space) notFound();

  const debate = await getDebate(espace as DebateSpace, slug);
  if (!debate) notFound();

  const [author, comments, myVote, session, debatePool, articlePool, byId] =
    await Promise.all([
      getDebateAuthor(debate),
      listComments(debate.id),
      getMyVote(debate.id),
      getSession(),
      listDebates({ limit: 60 }),
      listArticles(60),
      topicsById(),
    ]);

  const domain = domainOfSpace(debate.space);
  const topics = resolveTopics(debate.topic_ids ?? [], byId);
  // Contenus apparentes par thematiques (V3 §10), en bas de page.
  const relatedArticles = related(debate, articlePool);
  const relatedDebates = related(debate, debatePool);

  const path = `/debats/${debate.space}/${debate.slug}`;
  const signature = byline({ ...debate, author });
  const profession = professionLabel(signature.profession);
  const closed = isDebateClosed(debate.closes_at);
  const others = debatePool
    .filter((d) => d.id !== debate.id && domain.spaces.includes(d.space))
    .slice(0, 3);

  return (
    <Container className="py-8 sm:py-12">
      <Link
        href={`/debats?domaine=${domain.value}#liste`}
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeftIcon size={15} weight="bold" />
        Débats · {domain.label}
      </Link>

      {debate.status !== "approved" ? (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm">
          <StatusBadge status={debate.status} />
          <span className="text-[var(--muted)]">
            Ce débat n&apos;est pas encore ouvert au public.
          </span>
        </div>
      ) : null}

      <header className="mt-6 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <SpaceBadge space={debate.space} />
          <ThemeChips topics={topics} max={2} />
          {closed ? (
            <span className="inline-flex items-center rounded-full bg-[var(--surface-tertiary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)]">
              Fermé
            </span>
          ) : null}
        </div>
        <p className="kicker mt-4">{domain.question}</p>
        <h1 className="display mt-3 text-3xl sm:text-4xl lg:text-[2.65rem]">
          {debate.question}
        </h1>
        {debate.context ? (
          <p className="mt-5 whitespace-pre-line text-[17px] leading-relaxed text-[var(--muted)]">
            {debate.context}
          </p>
        ) : null}
      </header>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border)] py-4">
        <p className="text-sm">
          Proposé par <span className="font-medium">{signature.name}</span>
          {profession ? (
            <span className="text-[var(--muted)]"> / {profession}</span>
          ) : null}
          <span className="text-[var(--muted)]">
            {" / "}
            {formatDate(debate.published_at ?? debate.created_at)}
          </span>
        </p>
        <ShareRow path={path} title={debate.question} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <VotePanel
            debateId={debate.id}
            path={path}
            oui={debate.votes_oui}
            non={debate.votes_non}
            myVote={myVote}
            closed={closed}
          />

          {closed ? (
            <p className="rounded-card border border-[var(--border)] px-5 py-4 text-sm text-[var(--muted)]">
              Ce débat est fermé depuis le {formatDate(debate.closes_at)}. Les
              arguments restent consultables.
            </p>
          ) : (
            <ArgumentForm
              debateId={debate.id}
              path={path}
              myVote={myVote}
              signedIn={Boolean(session)}
              authorName={
                session?.profile
                  ? byline({ author: session.profile }).name
                  : null
              }
            />
          )}

          <section>
            <h2 className="display-md text-xl">
              Les arguments
              <span className="data ml-2 text-[var(--muted)]">
                {comments.length}
              </span>
            </h2>
            <div className="mt-6">
              <ArgumentList comments={comments} path={path} />
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <ResourcesAside topicIds={debate.topic_ids} />

          {others.length > 0 ? (
            <aside>
              <h2 className="display-md border-b border-[var(--border)] pb-2 text-base">
                Dans le même domaine
              </h2>
              <ul className="mt-3 divide-y divide-[var(--separator)]">
                {others.map((other) => (
                  <li key={other.id} className="py-3">
                    <Link
                      href={`/debats/${other.space}/${other.slug}`}
                      className="text-sm font-medium leading-snug transition-colors hover:text-[var(--accent)]"
                    >
                      {other.question}
                    </Link>
                    <p className="data mt-1 text-xs text-[var(--muted)]">
                      {other.votes_total} votes / {other.comment_count} arguments
                    </p>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </div>

      {relatedArticles.length + relatedDebates.length > 0 ? (
        <section className="mt-16 border-t border-[var(--border)] pt-10">
          <h2 className="display-md text-xl">Pour aller plus loin</h2>
          <div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-3">
            {relatedArticles.length > 0 ? (
              <RelatedColumn
                title="Actualités apparentées"
                items={relatedArticles.map((a) => ({
                  key: a.id,
                  meta: formatDate(a.published_at ?? a.created_at),
                  label: a.title,
                  href: `/actualites/${a.slug}`,
                }))}
              />
            ) : null}
            {relatedDebates.length > 0 ? (
              <RelatedColumn
                title="Débats sur le même sujet"
                items={relatedDebates.map((d) => ({
                  key: d.id,
                  meta: `${d.votes_total} ${d.votes_total > 1 ? "votes" : "vote"}`,
                  label: d.question,
                  href: `/debats/${d.space}/${d.slug}`,
                }))}
              />
            ) : null}
          </div>
        </section>
      ) : null}
    </Container>
  );
}
