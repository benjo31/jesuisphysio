import Image from "next/image";
import Link from "next/link";
import { ContentTypeBadge, ThemeChips } from "@/components/ui/badges";
import { byline, formatDate, professionLabel, readingTime } from "@/lib/format";
import { isOptimizable } from "@/lib/images";
import type { ArticleWithAuthor } from "@/lib/types";

const FALLBACK = (slug: string) =>
  `https://picsum.photos/seed/jesuisphysio-${slug}/1200/800`;

export function ArticleCard({
  article,
  featured = false,
}: {
  article: ArticleWithAuthor;
  featured?: boolean;
}) {
  const author = byline(article);
  const profession = professionLabel(author.profession);
  const cover = article.cover_url ?? FALLBACK(article.slug);

  return (
    <article
      className={
        featured
          ? "group grid gap-6 md:grid-cols-2 md:items-center md:gap-10"
          : "group flex flex-col gap-4"
      }
    >
      <Link
        href={`/actualites/${article.slug}`}
        className="relative block overflow-hidden rounded-image bg-[var(--surface-secondary)]"
      >
        <Image
          src={cover}
          unoptimized={!isOptimizable(cover)}
          alt=""
          width={featured ? 1200 : 800}
          height={featured ? 800 : 533}
          sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
          className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          priority={featured}
        />
      </Link>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="kicker">
            {formatDate(article.published_at ?? article.created_at)}
            {" / "}
            {readingTime(article.body)} min
          </p>
          {article.content_type ? (
            <ContentTypeBadge type={article.content_type} />
          ) : null}
        </div>
        <h3
          className={`display-md mt-2 ${featured ? "text-3xl sm:text-4xl" : "text-xl"}`}
        >
          <Link
            href={`/actualites/${article.slug}`}
            className="transition-colors group-hover:text-[var(--accent)]"
          >
            {article.title}
          </Link>
        </h3>
        {article.excerpt ? (
          <p
            className={`mt-3 text-[var(--muted)] ${featured ? "text-base leading-relaxed" : "line-clamp-3 text-sm leading-relaxed"}`}
          >
            {article.excerpt}
          </p>
        ) : null}
        <ThemeChips topics={article.topics} max={1} className="mt-3" />
        <p className="mt-4 text-sm">
          <span className="font-medium">{author.name}</span>
          {profession ? (
            <span className="text-[var(--muted)]"> / {profession}</span>
          ) : null}
        </p>
      </div>
    </article>
  );
}
