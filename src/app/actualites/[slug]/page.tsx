import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import { ArticleViewPing } from "@/components/content/article-view-ping";
import { Markdown } from "@/components/content/markdown";
import { StatusBadge } from "@/components/ui/badges";
import { Container } from "@/components/ui/container";
import { ShareRow } from "@/components/ui/share-row";
import { getArticle, listArticles } from "@/lib/data/articles";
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

  const others = (await listArticles(4)).filter((a) => a.id !== article.id).slice(0, 3);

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
            href="/debats"
            className="text-sm font-medium text-[var(--accent)] underline underline-offset-4"
          >
            En débattre
          </Link>
        </div>
      </Container>

      {others.length > 0 ? (
        <Container className="mt-16 border-t border-[var(--border)] pt-10">
          <h2 className="display-md text-xl">À lire ensuite</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-8 sm:grid-cols-3">
            {others.map((other) => (
              <li key={other.id}>
                <p className="kicker">
                  {formatDate(other.published_at ?? other.created_at)}
                </p>
                <h3 className="display-md mt-2 text-base leading-snug">
                  <Link
                    href={`/actualites/${other.slug}`}
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {other.title}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>
        </Container>
      ) : null}

      <ArticleViewPing slug={article.slug} />
    </article>
  );
}
