import Link from "next/link";
import {
  ArrowRightIcon,
  ChatCircleTextIcon,
  FilesIcon,
  NewspaperIcon,
  ScalesIcon,
} from "@phosphor-icons/react/dist/ssr";
import { getPendingCounts, getPublicStats } from "@/lib/data/stats";
import { formatNumber } from "@/lib/format";

export default async function GestionOverviewPage() {
  const [pending, stats] = await Promise.all([
    getPendingCounts(),
    getPublicStats(),
  ]);

  const queues = [
    {
      href: "/gestion/actualites",
      label: "Actualités",
      count: pending.articles,
      icon: <NewspaperIcon size={18} weight="bold" />,
    },
    {
      href: "/gestion/debats",
      label: "Débats",
      count: pending.debates,
      icon: <ScalesIcon size={18} weight="bold" />,
    },
    {
      href: "/gestion/ressources",
      label: "Ressources",
      count: pending.resources,
      icon: <FilesIcon size={18} weight="bold" />,
    },
    {
      href: "/gestion/commentaires",
      label: "Arguments",
      count: pending.comments,
      icon: <ChatCircleTextIcon size={18} weight="bold" />,
    },
  ];

  return (
    <>
      <section className="mt-8">
        <h2 className="display-md text-xl">À relire</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          {pending.total > 0
            ? "Chaque contribution attend une relecture avant d'apparaître sur le site public."
            : "Rien n'attend de relecture. Les contributions arrivent ici dès leur dépôt."}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {queues.map((queue) => (
            <Link
              key={queue.href}
              href={queue.href}
              className={`group flex items-center gap-4 rounded-card border p-5 transition-colors ${
                queue.count > 0
                  ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_5%,transparent)]"
                  : "border-[var(--border)] hover:border-[var(--foreground)]"
              }`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full ${
                  queue.count > 0
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "bg-[var(--surface-secondary)] text-[var(--muted)]"
                }`}
              >
                {queue.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {queue.label}
                </span>
                <span className="data mt-0.5 block text-xs text-[var(--muted)]">
                  {queue.count > 0
                    ? `${queue.count} en attente`
                    : "Rien en attente"}
                </span>
              </span>
              <ArrowRightIcon
                size={16}
                weight="bold"
                className="shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 border-t border-[var(--border)] pt-8">
        <h2 className="display-md text-xl">Publié à ce jour</h2>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {[
            { label: "Actualités", value: stats.articles },
            { label: "Débats", value: stats.debates },
            { label: "Votes", value: stats.votes },
            { label: "Arguments", value: stats.arguments },
          ].map((item) => (
            <div key={item.label}>
              <dt className="kicker">{item.label}</dt>
              <dd className="data mt-2 text-3xl font-semibold">
                {formatNumber(item.value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
