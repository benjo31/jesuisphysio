import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
} from "@phosphor-icons/react/dist/ssr";
import { RelatedColumn } from "@/components/content/related-column";
import {
  ContentTypeBadge,
  KindBadge,
  ThemeChips,
} from "@/components/ui/badges";
import { Container } from "@/components/ui/container";
import { ShareRow } from "@/components/ui/share-row";
import { listArticles } from "@/lib/data/articles";
import { listDebates } from "@/lib/data/debates";
import { getResource, listResources } from "@/lib/data/resources";
import { byline, formatDate, professionLabel } from "@/lib/format";
import { isOptimizable, videoThumbnail } from "@/lib/images";
import { related } from "@/lib/related";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

const OPEN_LABEL = {
  pdf: "Ouvrir le PDF",
  video: "Voir la vidéo",
  image: "Voir l'image",
  link: "Ouvrir le lien",
  doc: "Ouvrir le document",
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const resource = await getResource(id);
  if (!resource) return { title: "Ressource introuvable" };
  return {
    title: resource.title,
    description: resource.description ?? undefined,
  };
}

export default async function RessourcePage({ params }: Props) {
  const { id } = await params;
  const resource = await getResource(id);
  if (!resource) notFound();

  const [resourcePool, articlePool, debatePool] = await Promise.all([
    listResources({ limit: 120 }),
    listArticles(60),
    listDebates({ limit: 60 }),
  ]);

  const author = byline(resource);
  const profession = professionLabel(author.profession);
  const path = `/ressources/${resource.id}`;
  const preview =
    resource.kind === "image"
      ? resource.url
      : resource.kind === "video"
        ? videoThumbnail(resource.url)
        : null;

  // Apparentes par thematiques (V3 §7.2 et §10).
  const relatedArticles = related(resource, articlePool);
  const relatedResources = related(resource, resourcePool);
  const relatedDebates = related(resource, debatePool);
  const hasRelated =
    relatedArticles.length + relatedResources.length + relatedDebates.length >
    0;

  return (
    <article className="pb-4">
      <Container size="narrow" className="pt-8 sm:pt-12">
        <Link
          href="/ressources"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeftIcon size={15} weight="bold" />
          Toutes les ressources
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            {resource.content_type ? (
              <ContentTypeBadge type={resource.content_type} />
            ) : null}
            <KindBadge kind={resource.kind} />
          </div>

          <h1 className="display mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
            {resource.title}
          </h1>

          {resource.description ? (
            <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-[var(--muted)]">
              {resource.description}
            </p>
          ) : null}

          <ThemeChips topics={resource.topics} max={2} className="mt-5" />

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
            <p className="text-sm">
              <span className="font-medium">{author.name}</span>
              {profession ? (
                <span className="text-[var(--muted)]"> / {profession}</span>
              ) : null}
              <span className="text-[var(--muted)]">
                {" / "}
                {formatDate(resource.published_at ?? resource.created_at)}
              </span>
            </p>
            <ShareRow path={path} title={resource.title} />
          </div>
        </header>
      </Container>

      {preview ? (
        <Container size="narrow" className="mt-8">
          <a
            href={resource.url}
            target="_blank"
            rel="noreferrer noopener"
            className="block overflow-hidden rounded-image border border-[var(--border)]"
          >
            <Image
              src={preview}
              unoptimized={!isOptimizable(preview)}
              alt=""
              width={1200}
              height={750}
              sizes="(max-width: 768px) 100vw, 768px"
              className="aspect-[16/10] w-full object-cover"
            />
          </a>
        </Container>
      ) : null}

      <Container size="narrow" className="mt-8">
        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
        >
          {OPEN_LABEL[resource.kind]}
          <ArrowUpRightIcon size={16} weight="bold" />
        </a>
      </Container>

      {hasRelated ? (
        <Container className="mt-16 border-t border-[var(--border)] pt-10">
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
            {relatedResources.length > 0 ? (
              <RelatedColumn
                title="Ressources apparentées"
                items={relatedResources.map((r) => ({
                  key: r.id,
                  meta:
                    r.topics[0]?.name ??
                    formatDate(r.published_at ?? r.created_at),
                  label: r.title,
                  href: `/ressources/${r.id}`,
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
    </article>
  );
}
