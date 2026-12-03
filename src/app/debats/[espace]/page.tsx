import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { DebateCard } from "@/components/content/debate-card";
import { ResourcesAside } from "@/components/debate/resources-aside";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { SPACES, getSpace, type DebateSpace } from "@/lib/constants";
import { listDebates } from "@/lib/data/debates";
import { formatNumber } from "@/lib/format";

export const revalidate = 60;

type Props = { params: Promise<{ espace: string }> };

export function generateStaticParams() {
  return SPACES.map((space) => ({ espace: space.value }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { espace } = await params;
  const space = getSpace(espace);
  if (!space) return { title: "Espace introuvable" };

  return {
    title: `Débats / ${space.label}`,
    description: space.description,
  };
}

export default async function EspacePage({ params }: Props) {
  const { espace } = await params;
  const space = getSpace(espace);
  if (!space) notFound();

  const debates = await listDebates({ space: espace as DebateSpace, limit: 40 });
  const votes = debates.reduce((sum, d) => sum + d.votes_total, 0);
  const args = debates.reduce((sum, d) => sum + d.comment_count, 0);

  return (
    <Container className="py-10 sm:py-14">
      <nav className="flex flex-wrap items-center gap-2 text-sm">
        <Link
          href="/debats"
          className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          Débats
        </Link>
        {SPACES.map((s) => (
          <Link
            key={s.value}
            href={`/debats/${s.value}`}
            aria-current={s.value === space.value ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1 transition-colors ${
              s.value === space.value
                ? "border-[var(--accent)] font-semibold text-[var(--accent)]"
                : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      <header className="mt-8 border-b border-[var(--border)] pb-8">
        <p className="kicker text-[var(--accent)]">
          #jesuisphysio est en soutien {space.supportOf}
        </p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">{space.question}</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[var(--muted)]">
          {space.description}
        </p>
        <p className="data mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--muted)]">
          <span>
            {formatNumber(debates.length)}{" "}
            {debates.length > 1 ? "débats ouverts" : "débat ouvert"}
          </span>
          <span>{formatNumber(votes)} votes</span>
          <span>{formatNumber(args)} arguments</span>
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-12">
        <section>
          {debates.length === 0 ? (
            <EmptyState
              icon={<ChatsCircleIcon size={20} />}
              title={`Aucun débat dans ${space.label}`}
              description="Cet espace attend sa première question. Formulez-la de façon à ce qu'on puisse y répondre par oui ou par non."
              actionHref={`/contribuer/debat?espace=${space.value}`}
              actionLabel="Lancer un débat"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {debates.map((debate, i) => (
                <Reveal key={debate.id} delay={Math.min(i, 4) * 0.05}>
                  <DebateCard debate={debate} />
                </Reveal>
              ))}
            </div>
          )}

          <Link
            href={`/contribuer/debat?espace=${space.value}`}
            className="mt-8 inline-flex h-11 items-center rounded-full border border-[var(--foreground)] px-5 text-sm font-semibold transition-colors hover:bg-[var(--foreground)] hover:text-[var(--background)]"
          >
            Proposer une question dans {space.label}
          </Link>
        </section>

        <ResourcesAside />
      </div>
    </Container>
  );
}
