import { Pill } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/gestion/review-actions";
import {
  ReviewCard,
  ReviewList,
  StatusFilter,
  parseStatus,
} from "@/components/gestion/review-shell";
import { byline } from "@/lib/format";
import { listCommentsToReview } from "@/lib/data/moderation";

export const metadata = { title: "Arguments" };

export default async function GestionCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const status = parseStatus(statut);
  const comments = await listCommentsToReview(status);

  return (
    <>
      <StatusFilter basePath="/gestion/commentaires" current={status} />

      {comments.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Aucun argument"
            description="Rien dans cette file pour l'instant."
          />
        </div>
      ) : (
        <ReviewList>
          {comments.map((comment) => (
            <ReviewCard
              key={comment.id}
              title={comment.debate?.question ?? "Débat supprimé"}
              href={
                comment.debate
                  ? `/debats/${comment.debate.space}/${comment.debate.slug}`
                  : undefined
              }
              status={comment.status}
              author={byline(comment)}
              createdAt={comment.created_at}
              reason={comment.rejection_reason}
              badges={
                comment.choice ? (
                  <Pill
                    className={
                      comment.choice === "oui"
                        ? "border-oui text-oui"
                        : "border-non text-non"
                    }
                  >
                    {comment.choice === "oui" ? "Pour" : "Contre"}
                  </Pill>
                ) : null
              }
              actions={
                <ReviewActions
                  entity="comments"
                  id={comment.id}
                  status={comment.status}
                />
              }
            >
              <p className="whitespace-pre-line border-l-2 border-[var(--border)] pl-3 text-[var(--foreground)]">
                {comment.body}
              </p>
            </ReviewCard>
          ))}
        </ReviewList>
      )}
    </>
  );
}
