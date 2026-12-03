import { SpaceBadge } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/gestion/review-actions";
import {
  ReviewCard,
  ReviewList,
  StatusFilter,
  parseStatus,
} from "@/components/gestion/review-shell";
import { DOMAINS } from "@/lib/constants";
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
        DOMAINS.map((domain) => {
          const rows = debates.filter((d) => domain.spaces.includes(d.space));
          if (rows.length === 0) return null;

          return (
            <section key={domain.value} className="mt-10">
              <h2 className="display-md border-b border-[var(--border)] pb-3 text-lg">
                <span className="data mr-2 text-sm text-[var(--accent)]">
                  {String(domain.number).padStart(2, "0")}
                </span>
                {domain.label}
                <span className="data ml-2 text-sm text-[var(--muted)]">
                  {rows.length}
                </span>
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
