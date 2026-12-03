"use client";

import { useRef, useState } from "react";
import { TagIcon } from "@phosphor-icons/react/dist/ssr";
import {
  setResourceContentType,
  setResourceTopics,
} from "@/lib/actions/moderation";
import { CONTENT_TYPES, type ContentType } from "@/lib/constants";
import { groupTopics } from "@/lib/topics";
import type { Topic } from "@/lib/types";

/**
 * Controles d'etiquetage pour le staff, dans la file de moderation :
 * multi-selection d'etiquettes groupees + type de contenu. Chaque changement
 * est enregistre a la volee.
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
  const topicsFormRef = useRef<HTMLFormElement>(null);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(currentTopicIds),
  );

  function toggle(topicId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
    // Attend le prochain rendu pour que les inputs caches soient a jour.
    requestAnimationFrame(() => topicsFormRef.current?.requestSubmit());
  }

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-4">
      <form ref={topicsFormRef} action={setResourceTopics}>
        <input type="hidden" name="id" value={id} />
        {[...selected].map((tid) => (
          <input key={tid} type="hidden" name="topicIds" value={tid} />
        ))}
        <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
          <TagIcon size={14} weight="bold" />
          Thématiques
        </p>
        <div className="mt-2 space-y-2">
          {groups.map((group) => (
            <div key={group.group} className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                {group.label}
              </span>
              {group.items.map((topic) => {
                const active = selected.has(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => toggle(topic.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--field-border)] text-[var(--foreground)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {topic.name}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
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
