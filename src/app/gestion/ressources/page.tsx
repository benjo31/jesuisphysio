import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr";
import { ContentTypeBadge, KindBadge, Pill } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/gestion/review-actions";
import { ResourceTopicControl } from "@/components/gestion/resource-topic-control";
import {
  ReviewCard,
  ReviewList,
  StatusFilter,
  parseStatus,
} from "@/components/gestion/review-shell";
import { byline } from "@/lib/format";
import { listResourcesToReview } from "@/lib/data/moderation";
import { listTopics } from "@/lib/data/resources";

export const metadata = { title: "Ressources" };

export default async function GestionResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const status = parseStatus(statut);
  const [resources, topics] = await Promise.all([
    listResourcesToReview(status),
    listTopics(),
  ]);

  return (
    <>
      <StatusFilter basePath="/gestion/ressources" current={status} />

      {resources.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Aucune ressource"
            description="Rien dans cette file pour l'instant."
          />
        </div>
      ) : (
        <ReviewList>
          {resources.map((resource) => (
            <ReviewCard
              key={resource.id}
              title={resource.title}
              status={resource.status}
              author={byline(resource)}
              createdAt={resource.created_at}
              reason={resource.rejection_reason}
              badges={
                <>
                  <KindBadge kind={resource.kind} />
                  {resource.content_type ? (
                    <ContentTypeBadge type={resource.content_type} />
                  ) : null}
                  {resource.topics.map((t) => (
                    <Pill key={t.id}>{t.name}</Pill>
                  ))}
                </>
              }
              actions={
                <ReviewActions
                  entity="resources"
                  id={resource.id}
                  status={resource.status}
                />
              }
            >
              {resource.description ? <p>{resource.description}</p> : null}
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] underline underline-offset-4"
              >
                Ouvrir le document
                <ArrowSquareOutIcon size={14} weight="bold" />
              </a>
              <ResourceTopicControl
                id={resource.id}
                currentTopicIds={resource.topic_ids}
                currentContentType={resource.content_type}
                topics={topics}
              />
            </ReviewCard>
          ))}
        </ReviewList>
      )}
    </>
  );
}
