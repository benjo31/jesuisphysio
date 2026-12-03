"use client";

import { useRef, useState } from "react";
import { TagIcon } from "@phosphor-icons/react/dist/ssr";
import {
  setResourceContentType,
  setResourceTopics,
} from "@/lib/actions/moderation";
import { CONTENT_TYPES, type ContentType } from "@/lib/constants";
import { groupTopics, topicNumber } from "@/lib/topics";
import type { Topic } from "@/lib/types";

const MAX_TOPICS = 2;

/**
 * Controles de classement pour le staff, dans la file de moderation :
 * thematique principale + une secondaire facultative (architecture V3),
 * choisies parmi les 13 thematiques communes, et type de contenu. Chaque
 * changement est enregistre a la volee ; l'ordre fait foi (1re = principale).
 * Les anciennes etiquettes libres deja posees restent visibles pour pouvoir
 * les retirer.
 */
export function ResourceTopicControl({
  id,
  currentTopicIds,
  currentContentType,
  topics,
}: {
  id: string;
  currentTopicIds: string[];
  currentContentType: ContentType | null;
  topics: Topic[];
}) {
  const groups = groupTopics(topics);
  const common = groups.find((g) => g.group === "communes")?.items ?? [];
  const legacy = (groups.find((g) => g.group === "autres")?.items ?? []).filter(
    (t) => currentTopicIds.includes(t.id),
  );
  const topicsFormRef = useRef<HTMLFormElement>(null);
  const [selected, setSelected] = useState<string[]>(() => currentTopicIds);

  function toggle(topicId: string) {
    setSelected((prev) => {
      if (prev.includes(topicId)) return prev.filter((x) => x !== topicId);
      if (prev.length >= MAX_TOPICS) return prev;
      return [...prev, topicId];
    });
    // Attend le prochain rendu pour que les inputs caches soient a jour.
    requestAnimationFrame(() => topicsFormRef.current?.requestSubmit());
  }

  const full = selected.length >= MAX_TOPICS;

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-4">
      <form ref={topicsFormRef} action={setResourceTopics}>
        <input type="hidden" name="id" value={id} />
        {selected.map((tid) => (
          <input key={tid} type="hidden" name="topicIds" value={tid} />
        ))}
        <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
          <TagIcon size={14} weight="bold" />
          Thématiques
          <span className="font-normal">
            : 1 principale + 1 secondaire facultative
          </span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {[...common, ...legacy].map((topic) => {
            const rank = selected.indexOf(topic.id);
            const active = rank !== -1;
            const n = topicNumber(topic);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggle(topic.id)}
                aria-pressed={active}
                disabled={!active && full}
                title={topic.blurb ?? undefined}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : n
                      ? "border-[var(--field-border)] text-[var(--foreground)] hover:border-[var(--accent)]"
                      : "border-dashed border-[var(--field-border)] text-[var(--muted)]"
                }`}
              >
                {n ? <span className="data opacity-60">{n}</span> : null}
                {topic.name}
                {active ? (
                  <span className="text-[9px] font-semibold uppercase tracking-wide opacity-80">
                    {rank === 0 ? "principale" : "secondaire"}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {selected.length > MAX_TOPICS ? (
          <p className="mt-2 text-[11px] text-[var(--warning)]">
            Plus de deux étiquettes : retirez-en pour respecter la règle.
          </p>
        ) : null}
      </form>

      <form action={setResourceContentType} className="mt-3 flex items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <label
          htmlFor={`ctype-${id}`}
          className="text-xs font-medium text-[var(--muted)]"
        >
          Type
        </label>
        <select
          id={`ctype-${id}`}
          name="contentType"
          defaultValue={currentContentType ?? ""}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="rounded-full border border-[var(--field-border)] bg-[var(--field-background)] px-3 py-1.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]"
        >
          <option value="">Non précisé</option>
          {CONTENT_TYPES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </form>
    </div>
  );
}
