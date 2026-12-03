import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { DebateCard } from "@/components/content/debate-card";
import { ResourcesAside } from "@/components/debate/resources-aside";
import { Container, PageHeader } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { SPACES } from "@/lib/constants";
import { listDebates } from "@/lib/data/debates";
import { formatNumber } from "@/lib/format";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Espaces de débats",
  description:
    "Quatre espaces pour trancher : Association, Profession, Patient, Santé. Votez oui ou non, puis argumentez.",
};

export default async function DebatsPage() {
  const debates = await listDebates({ limit: 40 });

  const stats = new Map(
    SPACES.map((space) => {
      const list = debates.filter((d) => d.space === space.value);
      return [
        space.value,
        {
          debates: list.length,
          votes: list.reduce((sum, d) => sum + d.votes_total, 0),
        },
      ];
    }),
  );

  const recent = debates.slice(0, 6);

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Espaces de débats"
        lead="Une question, deux réponses possibles, et surtout des arguments. Votez sans compte, puis expliquez pourquoi."
        action={
          <Link
            href="/contribuer/debat"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Lancer un débat
          </Link>
        }
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SPACES.map((space, i) => {
          const s = stats.get(space.value);
          return (
            <Reveal key={space.value} delay={i * 0.06}>
              <Link
                href={`/debats/${space.value}`}
                className="group flex h-full flex-col rounded-card border border-[var(--border)] p-6 transition-colors hover:border-[var(--accent)]"
              >
                <p className="display-md text-2xl transition-colors group-hover:text-[var(--accent)]">
                  {space.label}
                </p>
                <p className="mt-2 text-sm font-medium">{space.question}</p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {space.description}
                </p>
                <p className="data mt-6 flex items-center gap-4 text-xs text-[var(--muted)]">
                  <span>
                    {formatNumber(s?.debates ?? 0)}{" "}
                    {(s?.debates ?? 0) > 1 ? "débats" : "débat"}
                  </span>
                  <span>{formatNumber(s?.votes ?? 0)} votes</span>
                  <ArrowRightIcon
                    size={15}
                    weight="bold"
                    className="ml-auto text-[var(--accent)] transition-transform group-hover:translate-x-1"
                  />
                </p>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-12">
        <section>
          <h2 className="display-md border-b border-[var(--border)] pb-3 text-xl">
            Débats ouverts
          </h2>

          {recent.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<ChatsCircleIcon size={20} />}
                title="Les débats arrivent"
                description="Aucune question n'est encore ouverte au vote. Proposez la première : elle sera relue puis publiée dans l'espace choisi."
                actionHref="/contribuer/debat"
                actionLabel="Lancer un débat"
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {recent.map((debate, i) => (
                <Reveal key={debate.id} delay={Math.min(i, 4) * 0.05}>
                  <DebateCard debate={debate} />
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <ResourcesAside />
      </div>
    </Container>
  );
}
