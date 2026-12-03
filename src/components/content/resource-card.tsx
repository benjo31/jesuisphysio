import Image from "next/image";
import {
  ArrowUpRightIcon,
  FileArrowDownIcon,
  FilePdfIcon,
  ImageIcon,
  LinkSimpleIcon,
  PlayCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  ContentTypeBadge,
  KindBadge,
  ThemeChips,
} from "@/components/ui/badges";
import { byline, formatDate, professionLabel } from "@/lib/format";
import { isOptimizable, videoThumbnail } from "@/lib/images";
import type { ResourceKind } from "@/lib/constants";
import type { ResourceWithTopics } from "@/lib/types";

const ICONS: Record<ResourceKind, typeof LinkSimpleIcon> = {
  pdf: FilePdfIcon,
  video: PlayCircleIcon,
  image: ImageIcon,
  link: LinkSimpleIcon,
  doc: FileArrowDownIcon,
};

/** URL d'apercu quand elle est derivable : image directe ou vignette video. */
function previewSrc(resource: ResourceWithTopics): string | null {
  if (resource.kind === "image") return resource.url;
  if (resource.kind === "video") return videoThumbnail(resource.url);
  return null;
}

export function ResourceCard({ resource }: { resource: ResourceWithTopics }) {
  const Icon = ICONS[resource.kind];
  const author = byline(resource);
  const profession = professionLabel(author.profession);
  const preview = previewSrc(resource);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-[var(--border)] transition-colors hover:border-[var(--accent)]">
      {/* Apercu visuel : incite au clic plutot qu'une simple ligne de titre */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-secondary)]">
        {preview ? (
          <Image
            src={preview}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={!isOptimizable(preview)}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--accent)_14%,transparent),transparent_60%)]"
          >
            <Icon
              size={52}
              weight="duotone"
              className="text-[var(--accent)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}

        {resource.kind === "video" && preview ? (
          <span className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm">
              <PlayCircleIcon size={30} weight="fill" />
            </span>
          </span>
        ) : null}

        <span className="absolute left-3 top-3">
          <KindBadge kind={resource.kind} />
        </span>
        <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-[var(--surface)]/85 text-[var(--muted)] backdrop-blur-sm transition-colors group-hover:text-[var(--accent)]">
          <ArrowUpRightIcon size={15} weight="bold" />
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        {resource.content_type ? (
          <div className="mb-1.5">
            <ContentTypeBadge type={resource.content_type} />
          </div>
        ) : null}

        <h3 className="display-md text-base leading-snug">
          <a
            href={resource.url}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors group-hover:text-[var(--accent)]"
          >
            <span className="absolute inset-0" aria-hidden />
            {resource.title}
          </a>
        </h3>

        {resource.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
            {resource.description}
          </p>
        ) : null}

        <ThemeChips topics={resource.topics} max={1} className="mt-3" />

        <p className="mt-auto pt-3 text-xs text-[var(--muted)]">
          {author.name}
          {profession ? ` / ${profession}` : ""}
          {" / "}
          {formatDate(resource.published_at ?? resource.created_at)}
        </p>
      </div>
    </article>
  );
}
