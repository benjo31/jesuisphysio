import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  CaretDownIcon,
  ChatsCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { DebateCard } from "@/components/content/debate-card";
import { ResourcesAside } from "@/components/debate/resources-aside";
import { Container, PageHeader } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import {
  DOMAINS,
  getDomain,
  isDebateClosed,
} from "@/lib/constants";
import { listDebates } from "@/lib/data/debates";
import { listTopics } from "@/lib/data/resources";
import { formatNumber } from "@/lib/format";
import { groupTopics, topicNumber } from "@/lib/topics";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Débats",
  description:
    "Trois domaines pour poser une question précise et confronter les points de vue : exercer la physiothérapie, soigner et être soigné, faire évoluer le système de santé.",
};

type Statut = "ouvert" | "ferme";
type Params = { domaine?: string; theme?: string; statut?: string };
type Props = { searchParams: Promise<Params> };

function href(next: Params): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value) params.set(key, value);
  }
  const q = params.toString();
  return q ? `/debats?${q}#liste` : "/debats#liste";
}

export default async function DebatsPage({ searchParams }: Props) {
  const { domaine, theme, statut } = await searchParams;
  const [debates, topics] = await Promise.all([
    listDebates({ limit: 120 }),
    listTopics(),
  ]);

  const activeDomain = getDomain(domaine);
  const activeTheme = topics.find((t) => t.slug === theme);
  const activeStatut: Statut | undefined =
    statut === "ouvert" || statut === "ferme" ? statut : undefined;
  const state: Params = {
    domaine: activeDomain?.value,
    theme: activeTheme?.slug,
    statut: activeStatut,
  };
  const filtered = Boolean(activeDomain || activeTheme || activeStatut);

  const stats = new Map(
    DOMAINS.map((domain) => {
      const list = debates.filter((d) => domain.spaces.includes(d.space));
      return [
        domain.value,
        {
          debates: list.length,
          votes: list.reduce((sum, d) => sum + d.votes_total, 0),
        },
      ];
    }),
  );

  const matching = debates.filter(
    (d) =>
      (!activeDomain || activeDomain.spaces.includes(d.space)) &&
      (!activeTheme || (d.topic_ids ?? []).includes(activeTheme.id)),
  );
  const open = matching.filter((d) => !isDebateClosed(d.closes_at));
  const closed = matching.filter((d) => isDebateClosed(d.closes_at));
  const showOpen = activeStatut !== "ferme";
  const showClosed = activeStatut !== "ouvert";

  const common =
    groupTopics(topics).find((g) => g.group === "communes")?.items ?? [];
  const contributeHref = activeDomain
    ? `/contribuer/debat?espace=${activeDomain.defaultSpace}`
    : "/contribuer/debat";

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Débats"
        lead="Une question précise, son contexte, et des points de vue argumentés. Les domaines donnent l'angle du débat, les thématiques son sujet."
        action={
          <Link
            href={contributeHref}
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Lancer un débat
          </Link>
        }
      />

      {/* Trois portes d'entree */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {DOMAINS.map((domain, i) => {
          const s = stats.get(domain.value);
          const active = activeDomain?.value === domain.value;
          return (
            <Reveal key={domain.value} delay={i * 0.06}>
              <Link
                href={href({
                  ...state,
                  domaine: active ? undefined : domain.value,
                })}
                aria-current={active ? "true" : undefined}
                className={`group flex h-full flex-col rounded-card border p-6 transition-colors hover:border-[var(--accent)] ${
                  active
                    ? "border-[var(--accent)] bg-[var(--surface-secondary)]"
                    : "border-[var(--border)]"
                }`}
              >
                <p className="data text-sm text-[var(--accent)]">
                  {String(domain.number).padStart(2, "0")}
                </p>
                <p className="display-md mt-3 text-2xl transition-colors group-hover:text-[var(--accent)]">
                  {domain.label}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {domain.question}
                </p>
                <p className="data mt-auto flex items-center gap-4 pt-6 text-xs text-[var(--muted)]">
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

      <div
        id="liste"
        className="mt-14 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_300px] lg:gap-12"
      >
        <section className="min-w-0">
          {/* Filtres */}
          <div className="space-y-4 border-b border-[var(--border)] pb-6">
            <ChipRow label="Domaine">
              <Chip
                href={href({ ...state, domaine: undefined })}
                active={!activeDomain}
              >
                Tous
              </Chip>
              {DOMAINS.map((d) => (
                <Chip
                  key={d.value}
                  href={href({ ...state, domaine: d.value })}
                  active={activeDomain?.value === d.value}
                >
                  {d.short}
                </Chip>
              ))}
            </ChipRow>

            <ChipRow label="Statut">
              <Chip
                href={href({ ...state, statut: undefined })}
                active={!activeStatut}
              >
                Tous
              </Chip>
              <Chip
                href={href({ ...state, statut: "ouvert" })}
                active={activeStatut === "ouvert"}
              >
                Ouverts
              </Chip>
              <Chip
                href={href({ ...state, statut: "ferme" })}
                active={activeStatut === "ferme"}
              >
                Fermés
              </Chip>
            </ChipRow>

            <details open={Boolean(activeTheme)} className="group/theme">
              <summary className="kicker flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
                Thématique
                {activeTheme ? (
                  <span className="normal-case tracking-normal text-[var(--accent)]">
                    · {activeTheme.name}
                  </span>
                ) : null}
                <CaretDownIcon
                  size={13}
                  weight="bold"
                  className="transition-transform group-open/theme:rotate-180"
                />
              </summary>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip
                  href={href({ ...state, theme: undefined })}
                  active={!activeTheme}
                >
                  Toutes
                </Chip>
                {common.map((t) => (
                  <Chip
                    key={t.id}
                    href={href({ ...state, theme: t.slug })}
                    active={activeTheme?.id === t.id}
                  >
                    <span className="data mr-1.5 opacity-60">
                      {topicNumber(t)}
                    </span>
                    {t.name}
                  </Chip>
                ))}
              </div>
            </details>

            {filtered ? (
              <Link
                href="/debats#liste"
                className="inline-block text-sm text-[var(--accent)] underline underline-offset-4"
              >
                Réinitialiser les filtres
              </Link>
            ) : null}
          </div>

          {showOpen ? (
            <div className="mt-8">
              <h2 className="display-md flex items-baseline gap-2 text-xl">
                Débats ouverts
                <span className="data text-sm text-[var(--muted)]">
                  {open.length}
                </span>
              </h2>
              {open.length === 0 ? (
                <div className="mt-6">
                  <EmptyState
                    icon={<ChatsCircleIcon size={20} />}
                    title={
                      filtered
                        ? "Aucun débat ouvert dans cette sélection"
                        : "Les débats arrivent"
                    }
                    description="Une bonne question fait réagir et donne envie d'expliquer pourquoi. Proposez la première : elle sera relue puis publiée."
                    actionHref={contributeHref}
                    actionLabel="Lancer un débat"
                  />
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {open.map((debate, i) => (
                    <Reveal key={debate.id} delay={Math.min(i, 4) * 0.05}>
                      <DebateCard debate={debate} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {showClosed && (closed.length > 0 || activeStatut === "ferme") ? (
            <div className="mt-14">
              <h2 className="display-md flex items-baseline gap-2 text-xl">
                Débats fermés
                <span className="data text-sm text-[var(--muted)]">
                  {closed.length}
                </span>
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Les votes sont clos, les arguments restent consultables.
              </p>
              {closed.length === 0 ? (
                <p className="mt-6 text-sm text-[var(--muted)]">
                  Aucun débat fermé dans cette sélection.
                </p>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {closed.map((debate, i) => (
                    <Reveal key={debate.id} delay={Math.min(i, 4) * 0.05}>
                      <DebateCard debate={debate} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </section>

        <ResourcesAside topicIds={activeTheme ? [activeTheme.id] : []} />
      </div>
    </Container>
  );
}

function ChipRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="kicker w-24 shrink-0">{label}</span>
      {children}
    </div>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`inline-flex items-center rounded-full border px-3.5 py-1 text-sm transition-colors ${
        active
          ? "border-[var(--accent)] font-semibold text-[var(--accent)]"
          : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
      }`}
    >
      {children}
    </Link>
  );
}
