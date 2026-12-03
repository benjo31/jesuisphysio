"use client";

import { useMemo, useState } from "react";
import { PlusIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { groupTopics } from "@/lib/topics";
import type { Topic } from "@/lib/types";
import { fieldClass } from "./primitives";

/**
 * Selecteur d'etiquettes multiples, groupees par theme. Les ids selectionnes
 * sont rendus en inputs caches `topicIds` (multiples) ; un champ libre permet
 * de creer un tag (atterrit dans « Autres themes ») via `newTopic`.
 */
export function TopicPicker({
  topics,
  defaultSelected = [],
  label = "Étiquettes",
}: {
  topics: Topic[];
  defaultSelected?: string[];
  label?: string;
}) {
  const groups = useMemo(() => groupTopics(topics), [topics]);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(defaultSelected),
  );
  const [newTopic, setNewTopic] = useState("");

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium">
        {label}
        <span className="ml-1.5 font-normal text-[var(--muted)]">
          facultatif
        </span>
      </legend>
      <p className="mb-4 text-xs text-[var(--muted)]">
        Sélectionnez une ou plusieurs étiquettes qui décrivent le thème
        principal de votre publication. Elles la rapprochent des ressources et
        actualités qui s&apos;y rattachent.
      </p>

      {[...selected].map((id) => (
        <input key={id} type="hidden" name="topicIds" value={id} />
      ))}

      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.group}>
            <p className="kicker mb-2">{group.label}</p>
            <div className="flex flex-wrap gap-2">
              {group.items.map((topic) => {
                const active = selected.has(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => toggle(topic.id)}
                    aria-pressed={active}
                    title={topic.blurb ?? undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--field-border)] text-[var(--foreground)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {topic.name}
                    {active ? <XIcon size={12} weight="bold" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <label htmlFor="newTopic" className="mb-2 block text-sm font-medium">
          Ajouter une étiquette
          <span className="ml-1.5 font-normal text-[var(--muted)]">
            facultatif
          </span>
        </label>
        <div className="flex items-center gap-2 text-[var(--muted)]">
          <PlusIcon size={16} weight="bold" className="shrink-0" />
          <input
            id="newTopic"
            name="newTopic"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            maxLength={60}
            placeholder="Créer une nouvelle étiquette"
            className={fieldClass}
          />
        </div>
        <p className="mt-1.5 text-xs text-[var(--muted)]">
          Classée dans « Autres thèmes » et proposée ensuite à tous.
        </p>
      </div>
    </fieldset>
  );
}
