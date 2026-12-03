import Link from "next/link";
import { ChatsCircleIcon, UsersThreeIcon } from "@phosphor-icons/react/dist/ssr";
import { formatNumber, percent } from "@/lib/format";
import { SpaceBadge, ThemeChips } from "@/components/ui/badges";
import type { DebateWithStats } from "@/lib/types";

export function VoteBar({
  oui,
  non,
  compact = false,
}: {
  oui: number;
  non: number;
  compact?: boolean;
}) {
  const total = oui + non;
  const pOui = percent(oui, total);
  const pNon = total ? 100 - pOui : 0;

  if (!total) {
    return (
      <div className={compact ? "space-y-1.5" : "space-y-2"}>
        <div className="h-2 rounded-full bg-[var(--surface-tertiary)]" />
        <p className="text-xs text-[var(--muted)]">
          Aucun vote pour le moment. Le votre ouvrira le compteur.
        </p>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      <div className="flex h-2 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
        <div
          className="h-full bg-[var(--oui)]"
          style={{ width: `${pOui}%` }}
          role="presentation"
        />
        <div
          className="h-full bg-[var(--non)]"
          style={{ width: `${pNon}%` }}
          role="presentation"
        />
      </div>
      <div className="data flex items-center justify-between text-xs">
        <span className="text-[var(--oui)]">Oui {pOui}%</span>
        <span className="text-[var(--non)]">Non {pNon}%</span>
      </div>
    </div>
  );
}

export function DebateCard({ debate }: { debate: DebateWithStats }) {
  return (
    <article className="group relative flex h-full flex-col rounded-card border border-[var(--border)] p-5 transition-colors hover:border-[var(--accent)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <SpaceBadge space={debate.space} />
        <ThemeChips topics={debate.topics ?? []} max={1} />
      </div>

      <h3 className="display-md mt-4 text-xl">
        <Link
          href={`/debats/${debate.space}/${debate.slug}`}
          className="transition-colors group-hover:text-[var(--accent)]"
        >
          <span className="absolute inset-0" aria-hidden />
          {debate.question}
        </Link>
      </h3>

      {debate.context ? (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
          {debate.context}
        </p>
      ) : null}

      <div className="mt-auto pt-5">
        <VoteBar oui={debate.votes_oui} non={debate.votes_non} compact />
        <div className="data mt-3 flex items-center gap-4 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <UsersThreeIcon size={14} />
            {formatNumber(debate.votes_total)} votes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ChatsCircleIcon size={14} />
            {formatNumber(debate.comment_count)} arguments
          </span>
        </div>
      </div>
    </article>
  );
}
