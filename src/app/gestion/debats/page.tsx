import { SpaceBadge } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/gestion/review-actions";
import {
  ReviewCard,
  ReviewList,
  StatusFilter,
  parseStatus,
} from "@/components/gestion/review-shell";
import { SPACES } from "@/lib/constants";
import { byline } from "@/lib/format";
import { listDebatesToReview } from "@/lib/data/moderation";

export const metadata = { title: "Débats" };

export default async function GestionDebatesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const status = parseStatus(statut);
  const debates = await listDebatesToReview(status);

  return (
    <>
      <StatusFilter basePath="/gestion/debats" current={status} />

      {debates.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Aucun débat"
            description="Rien dans cette file pour l'instant."
          />
        </div>
      ) : (
        SPACES.map((space) => {
          const rows = debates.filter((d) => d.space === space.value);
          if (rows.length === 0) return null;

          return (
            <section key={space.value} className="mt-10">
              <h2 className="display-md border-b border-[var(--border)] pb-3 text-lg">
                {space.label}
              </h2>
              <ReviewList>
                {rows.map((debate) => (
                  <ReviewCard
                    key={debate.id}
                    title={debate.question}
                    href={
                      debate.status === "approved"
                        ? `/debats/${debate.space}/${debate.slug}`
                        : undefined
                    }
                    status={debate.status}
                    author={byline(debate)}
                    createdAt={debate.created_at}
                    reason={debate.rejection_reason}
                    badges={<SpaceBadge space={debate.space} />}
                    actions={
                      <ReviewActions
                        entity="debates"
                        id={debate.id}
                        status={debate.status}
                      />
                    }
                  >
                    {debate.context}
                  </ReviewCard>
                ))}
              </ReviewList>
            </section>
          );
        })
      )}
    </>
  );
}
