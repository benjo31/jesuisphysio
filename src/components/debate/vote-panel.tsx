"use client";

import { useOptimistic, useState, useTransition } from "react";
import { CheckCircleIcon, PencilSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { voteAction } from "@/lib/actions/debates";
import type { VoteChoice } from "@/lib/constants";
import { formatNumber, percent } from "@/lib/format";

type Tally = { oui: number; non: number; mine: VoteChoice | null };

export function VotePanel({
  debateId,
  path,
  oui,
  non,
  myVote,
  closed = false,
}: {
  debateId: string;
  path: string;
  oui: number;
  non: number;
  myVote: VoteChoice | null;
  closed?: boolean;
}) {
  const [, startTransition] = useTransition();
  const [changing, setChanging] = useState(false);

  const [tally, castOptimistic] = useOptimistic(
    { oui, non, mine: myVote } as Tally,
    (state, next: VoteChoice): Tally => {
      if (state.mine === next) return state;
      const updated = { ...state };
      if (state.mine === "oui") updated.oui -= 1;
      if (state.mine === "non") updated.non -= 1;
      if (next === "oui") updated.oui += 1;
      else updated.non += 1;
      updated.mine = next;
      return updated;
    },
  );

  function cast(choice: VoteChoice) {
    setChanging(false);
    startTransition(async () => {
      castOptimistic(choice);
      const data = new FormData();
      data.set("debateId", debateId);
      data.set("path", path);
      data.set("choice", choice);
      await voteAction(data);
    });
  }

  const total = tally.oui + tally.non;
  const pOui = percent(tally.oui, total);
  const pNon = total ? 100 - pOui : 0;
  const showButtons = !closed && (!tally.mine || changing);

  return (
    <section className="rounded-card border border-[var(--border)] p-5 sm:p-6">
      <p className="kicker">Votre position</p>

      {showButtons ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <ChoiceButton choice="oui" onSelect={cast} />
          <ChoiceButton choice="non" onSelect={cast} />
        </div>
      ) : (
        <div className="mt-4">
          {tally.mine ? (
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <CheckCircleIcon
                size={17}
                weight="fill"
                className={
                  tally.mine === "oui" ? "text-oui" : "text-non"
                }
              />
              <span>
                Vous avez répondu{" "}
                <strong className="font-semibold uppercase">{tally.mine}</strong>
              </span>
              {!closed ? (
                <button
                  type="button"
                  onClick={() => setChanging(true)}
                  className="inline-flex items-center gap-1 text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
                >
                  <PencilSimpleIcon size={13} weight="bold" />
                  changer
                </button>
              ) : null}
            </p>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              Ce débat est clos. Voici le résultat final.
            </p>
          )}
        </div>
      )}

      <div className="mt-6">
        <div className="flex items-end justify-between gap-4">
          <ResultLabel side="oui" pct={pOui} count={tally.oui} />
          <ResultLabel side="non" pct={pNon} count={tally.non} align="right" />
        </div>

        <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-[var(--surface-tertiary)]">
          <span
            className="bg-oui transition-[width] duration-500"
            style={{ width: `${total ? pOui : 0}%` }}
          />
          <span
            className="bg-non transition-[width] duration-500"
            style={{ width: `${total ? pNon : 0}%` }}
          />
        </div>

        <p className="data mt-3 text-[var(--muted)]">
          {total === 0
            ? "Aucun vote pour l'instant"
            : `${formatNumber(total)} ${total > 1 ? "votes" : "vote"}`}
        </p>
      </div>
    </section>
  );
}

function ChoiceButton({
  choice,
  onSelect,
}: {
  choice: VoteChoice;
  onSelect: (c: VoteChoice) => void;
}) {
  const isOui = choice === "oui";
  return (
    <button
      type="button"
      onClick={() => onSelect(choice)}
      className={`h-14 rounded-full border-2 text-base font-semibold uppercase tracking-wide transition-all active:scale-[0.98] ${
        isOui
          ? "border-oui text-oui hover:bg-oui hover:text-[var(--background)]"
          : "border-non text-non hover:bg-non hover:text-[var(--background)]"
      }`}
    >
      {isOui ? "Oui" : "Non"}
    </button>
  );
}

function ResultLabel({
  side,
  pct,
  count,
  align = "left",
}: {
  side: VoteChoice;
  pct: number;
  count: number;
  align?: "left" | "right";
}) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <p
        className={`display-md text-2xl ${side === "oui" ? "text-oui" : "text-non"}`}
      >
        {pct}%
      </p>
      <p className="data text-[var(--muted)]">
        {side === "oui" ? "Oui" : "Non"} / {formatNumber(count)}
      </p>
    </div>
  );
}
