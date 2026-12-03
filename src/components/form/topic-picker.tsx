"use client";

import { useMemo, useState } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr";
import { groupTopics, topicNumber } from "@/lib/topics";
import type { Topic } from "@/lib/types";

const MAX_TOPICS = 2;

/**
 * Selecteur de thematiques (architecture V3) : une thematique principale et,
 * si besoin, une seule secondaire, choisies dans la liste controlee des 13
 * thematiques communes. L'ordre de selection fait foi (1re = principale).
 * Les ids sont rendus en inputs caches `topicIds`, dans cet ordre.
 */
export function TopicPicker({
  topics,
  defaultSelected = [],
  label = "Thématiques",
}: {
  topics: Topic[];
  defaultSelected?: string[];
  label?: string;
}) {
  const common = useMemo(
    () => groupTopics(topics).find((g) => g.group === "communes")?.items ?? [],
    [topics],
  );
  const [selected, setSelected] = useState<string[]>(() =>
    defaultSelected.slice(0, MAX_TOPICS),
  );

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_TOPICS) return prev;
      return [...prev, id];
    });
  }

  const full = selected.length >= MAX_TOPICS;

  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium">{label}</legend>
      <p className="mb-4 text-xs text-[var(--muted)]">
        Choisissez la thématique principale, puis au besoin une seule
        thématique secondaire. Elles rapprochent votre publication des
        actualités, ressources et débats apparentés.
      </p>

      {selected.map((id) => (
        <input key={id} type="hidden" name="topicIds" value={id} />
      ))}

      <div className="flex flex-wrap gap-2">
        {common.map((topic) => {
          const rank = selected.indexOf(topic.id);
          const active = rank !== -1;
          const disabled = !active && full;
          const n = topicNumber(topic);
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => toggle(topic.id)}
              aria-pressed={active}
              disabled={disabled}
              title={topic.blurb ?? undefined}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--field-border)] text-[var(--foreground)] hover:border-[var(--accent)]"
              }`}
            >
              {n ? <span className="data opacity-60">{n}</span> : null}
              {topic.name}
              {active ? (
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                  {rank === 0 ? "principale" : "secondaire"}
                </span>
              ) : null}
              {active ? <XIcon size={12} weight="bold" /> : null}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-[var(--muted)]">
        {selected.length === 0
          ? "Aucune thématique choisie."
          : full
            ? "Thématique principale et secondaire choisies. Retirez-en une pour changer."
            : "Thématique principale choisie. Vous pouvez ajouter une thématique secondaire."}
      </p>
    </fieldset>
  );
}
