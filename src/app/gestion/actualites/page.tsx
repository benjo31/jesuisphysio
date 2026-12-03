import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/gestion/review-actions";
import {
  ReviewCard,
  ReviewList,
  StatusFilter,
  parseStatus,
} from "@/components/gestion/review-shell";
import { byline, excerptFrom, readingTime } from "@/lib/format";
import { listArticlesToReview } from "@/lib/data/moderation";

export const metadata = { title: "Actualités" };

export default async function GestionArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const status = parseStatus(statut);
  const articles = await listArticlesToReview(status);

  return (
    <>
      <StatusFilter basePath="/gestion/actualites" current={status} />

      {articles.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Aucune actualité"
            description="Rien dans cette file pour l'instant."
          />
        </div>
      ) : (
        <ReviewList>
          {articles.map((article) => (
            <ReviewCard
              key={article.id}
              title={article.title}
              href={
                article.status === "approved"
                  ? `/actualites/${article.slug}`
                  : undefined
              }
              status={article.status}
              author={byline(article)}
              createdAt={article.created_at}
              reason={article.rejection_reason}
              badges={
                <span className="data text-[11px] text-[var(--muted)]">
                  {readingTime(article.body)} min de lecture
                </span>
              }
              actions={
                <ReviewActions
                  entity="articles"
                  id={article.id}
                  status={article.status}
                />
              }
            >
              {article.excerpt || excerptFrom(article.body, 260)}
            </ReviewCard>
          ))}
        </ReviewList>
      )}
    </>
  );
}
