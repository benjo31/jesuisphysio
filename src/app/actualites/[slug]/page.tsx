import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { ArticleViewPing } from "@/components/content/article-view-ping";
import { Markdown } from "@/components/content/markdown";
import {
  ContentTypeBadge,
  StatusBadge,
  ThemeChips,
} from "@/components/ui/badges";
import { Container } from "@/components/ui/container";
import { ShareRow } from "@/components/ui/share-row";
import { getArticle, listArticles } from "@/lib/data/articles";
import { listDebates } from "@/lib/data/debates";
import { listResources } from "@/lib/data/resources";
import { related } from "@/lib/related";
import { byline, formatDate, professionLabel, readingTime } from "@/lib/format";
import { isOptimizable } from "@/lib/images";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Actualité introuvable" };

  return {
    title: article.title,
    description: article.excerpt ?? undefined,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt ?? undefined,
      images: article.cover_url ? [article.cover_url] : undefined,
      publishedTime: article.published_at ?? undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const author = byline(article);
  const profession = professionLabel(author.profession);
  const path = `/actualites/${article.slug}`;

  const [articlePool, resourcePool, debatePool] = await Promise.all([
    listArticles(60),
    listResources({ limit: 120 }),
    listDebates({ limit: 60 }),
  ]);

  // Apparentes par thematiques (V3 §10). A defaut, les dernieres actualites.
  const relatedArticles = related(article, articlePool);
  const others =
    relatedArticles.length > 0
      ? relatedArticles
      : articlePool.filter((a) => a.id !== article.id).slice(0, 3);
  const relatedResources = related(article, resourcePool);
  const relatedDebates = related(article, debatePool);
  const debateHref = relatedDebates[0]
    ? `/debats/${relatedDebates[0].space}/${relatedDebates[0].slug}`
    : "/debats";

  return (
    <article className="pb-4">
      <Container size="narrow" className="pt-8 sm:pt-12">
        <Link
          href="/actualites"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeftIcon size={15} weight="bold" />
          Toutes les actualités
        </Link>

        {article.status !== "approved" ? (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm">
            <StatusBadge status={article.status} />
            <span className="text-[var(--muted)]">
              Cette page n&apos;est visible que par vous et l&apos;équipe de
              relecture.
            </span>
          </div>
        ) : null}

        <header className="mt-8">
          <p className="kicker flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{formatDate(article.published_at ?? article.created_at)}</span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon size={13} weight="bold" />
              {readingTime(article.body)} min de lecture
            </span>
          </p>

          <h1 className="display mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
            {article.title}
          </h1>

          {article.excerpt ? (
            <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
              {article.excerpt}
            </p>
          ) : null}

          {article.content_type || article.topics.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {article.content_type ? (
                <ContentTypeBadge type={article.content_type} />
              ) : null}
              <ThemeChips topics={article.topics} max={2} />
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
            <p className="text-sm">
              <span className="font-medium">{author.name}</span>
              {profession ? (
                <span className="text-[var(--muted)]"> / {profession}</span>
              ) : null}
            </p>
            <ShareRow path={path} title={article.title} />
          </div>
        </header>
      </Container>

      {article.cover_url ? (
        <Container className="mt-10">
          <Image
            src={article.cover_url}
            unoptimized={!isOptimizable(article.cover_url)}
            alt=""
            width={1600}
            height={900}
            sizes="(max-width: 1024px) 100vw, 1024px"
            priority
            className="aspect-[16/9] w-full rounded-image object-cover"
          />
        </Container>
      ) : null}

      <Container size="narrow" className="mt-10">
        <div className="prose-article">
          <Markdown>{article.body}</Markdown>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
          <ShareRow
            path={path}
            title={article.title}
            label="Faire circuler"
          />
          <Link
            href={debateHref}
            className="text-sm font-medium text-[var(--accent)] underline underline-offset-4"
          >
            En débattre
          </Link>
        </div>
      </Container>

      {others.length + relatedResources.length + relatedDebates.length > 0 ? (
        <Container className="mt-16 border-t border-[var(--border)] pt-10">
          <h2 className="display-md text-xl">À lire ensuite</h2>
          <div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-3">
            {others.length > 0 ? (
              <RelatedColumn
                title={relatedArticles.length > 0 ? "Actualités apparentées" : "Dernières actualités"}
                items={others.map((other) => ({
                  key: other.id,
                  meta: formatDate(other.published_at ?? other.created_at),
                  label: other.title,
                  href: `/actualites/${other.slug}`,
                }))}
              />
            ) : null}
            {relatedResources.length > 0 ? (
              <RelatedColumn
                title="Ressources apparentées"
                items={relatedResources.map((r) => ({
                  key: r.id,
                  meta: r.topics[0]?.name ?? formatDate(r.published_at ?? r.created_at),
                  label: r.title,
                  href: r.url,
                  external: true,
                }))}
              />
            ) : null}
            {relatedDebates.length > 0 ? (
              <RelatedColumn
                title="Débats apparentés"
                items={relatedDebates.map((d) => ({
                  key: d.id,
                  meta: `${d.votes_total} ${d.votes_total > 1 ? "votes" : "vote"}`,
                  label: d.question,
                  href: `/debats/${d.space}/${d.slug}`,
                }))}
              />
            ) : null}
          </div>
        </Container>
      ) : null}

      <ArticleViewPing slug={article.slug} />
    </article>
  );
}

function RelatedColumn({
  title,
  items,
}: {
  title: string;
  items: {
    key: string;
    meta: string;
    label: string;
    href: string;
    external?: boolean;
  }[];
}) {
  return (
    <section>
      <h3 className="kicker border-b border-[var(--border)] pb-2">{title}</h3>
      <ul className="mt-4 space-y-5">
        {items.map((item) => (
          <li key={item.key}>
            <p className="kicker">{item.meta}</p>
            <p className="display-md mt-1.5 text-base leading-snug">
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
