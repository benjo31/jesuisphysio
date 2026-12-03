import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChatsCircleIcon,
  FilesIcon,
  PenNibIcon,
} from "@phosphor-icons/react/dist/ssr";
import { StatusBadge } from "@/components/ui/badges";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { ArticleRowActions } from "@/components/content/article-row-actions";
import { requireSession } from "@/lib/auth";
import { RESOURCE_KIND_LABEL, domainOfSpace } from "@/lib/constants";
import { listMyArticles } from "@/lib/data/articles";
import { listMyDebates } from "@/lib/data/debates";
import { listMyResources } from "@/lib/data/resources";
import { formatDate } from "@/lib/format";
import type { ContentStatus } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Mes contributions",
  robots: { index: false },
};

type Row = {
  key: string;
  title: string;
  meta: string;
  date: string;
  status: ContentStatus;
  href: string | null;
  editId?: string;
};

export default async function ContributionsPage() {
  const session = await requireSession("/compte/contributions");

  const [articles, debates, resources] = await Promise.all([
    listMyArticles(session.userId),
    listMyDebates(session.userId),
    listMyResources(session.userId),
  ]);

  const groups: { label: string; rows: Row[] }[] = [
    {
      label: "Actualités",
      rows: articles.map((a) => ({
        key: `a-${a.id}`,
        title: a.title,
        meta: "Actualité",
        date: a.published_at ?? a.created_at,
        status: a.status,
        href: a.status === "approved" ? `/actualites/${a.slug}` : null,
        editId: a.id,
      })),
    },
    {
      label: "Débats",
      rows: debates.map((d) => ({
        key: `d-${d.id}`,
        title: d.question,
        meta: domainOfSpace(d.space).short,
        date: d.published_at ?? d.created_at,
        status: d.status,
        href:
          d.status === "approved" ? `/debats/${d.space}/${d.slug}` : null,
      })),
    },
    {
      label: "Ressources",
      rows: resources.map((r) => ({
        key: `r-${r.id}`,
        title: r.title,
        meta: RESOURCE_KIND_LABEL[r.kind],
        date: r.published_at ?? r.created_at,
        status: r.status,
        href: r.status === "approved" ? "/ressources" : null,
      })),
    },
  ].filter((g) => g.rows.length > 0);

  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <Link
        href="/compte/profil"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeftIcon size={15} weight="bold" />
        Mon profil
      </Link>

      <h1 className="display mt-6 text-3xl sm:text-4xl">Mes contributions</h1>
      <p className="mt-4 leading-relaxed text-[var(--muted)]">
        Tout ce que vous avez déposé, avec son état de relecture.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <ContributeCTA
          Icon={PenNibIcon}
          title="Une actualité"
          text="Un témoignage, une analyse de terrain."
          href="/contribuer/actualite"
        />
        <ContributeCTA
          Icon={ChatsCircleIcon}
          title="Un débat"
          text="Une question à trancher par oui ou non."
          href="/contribuer/debat"
        />
        <ContributeCTA
          Icon={FilesIcon}
          title="Une ressource"
          text="Un document, une vidéo, un modèle utile."
          href="/contribuer/ressource"
        />
      </div>

      {groups.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Rien pour l'instant"
            description="Vous n'avez encore rien déposé. Choisissez un format ci-dessus pour lancer la discussion."
          />
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.label} className="mt-10">
            <h2 className="display-md border-b border-[var(--border)] pb-3 text-xl">
              {group.label}
            </h2>
            <ul className="divide-y divide-[var(--border)]">
              {group.rows.map((row) => (
                <li
                  key={row.key}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    {row.href ? (
                      <Link
                        href={row.href}
                        className="text-sm font-semibold transition-colors hover:text-[var(--accent)]"
                      >
                        {row.title}
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold">{row.title}</span>
                    )}
                    <p className="data mt-1 text-xs text-[var(--muted)]">
                      {row.meta} · {formatDate(row.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={row.status} />
                    {row.editId ? (
                      <ArticleRowActions id={row.editId} />
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </Container>
  );
}

function ContributeCTA({
  Icon,
  title,
  text,
  href,
}: {
  Icon: typeof ChatsCircleIcon;
  title: string;
  text: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-card border border-[var(--border)] p-5 transition-colors hover:border-[var(--foreground)]"
    >
      <span className="grid size-10 place-items-center rounded-full bg-[var(--surface-secondary)] text-[var(--accent)]">
        <Icon size={19} weight="duotone" />
      </span>
      <span className="display-md mt-4 flex items-center gap-1.5 text-base">
        {title}
        <ArrowRightIcon
          size={14}
          weight="bold"
          className="text-[var(--accent)] transition-transform group-hover:translate-x-0.5"
        />
      </span>
      <span className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
        {text}
      </span>
    </Link>
  );
}
