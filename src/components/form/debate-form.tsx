"use client";

import { useActionState, useState } from "react";
import { LightbulbIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/ssr";
import { createDebate } from "@/lib/actions/contributions";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { DOMAINS, domainOfSpace, type DebateSpace } from "@/lib/constants";
import type { Topic } from "@/lib/types";
import { Field, FormFooter, GuestIdentity, fieldClass } from "./primitives";
import { TopicPicker } from "./topic-picker";

export function DebateForm({
  defaultSpace,
  topics,
  signedIn,
  authorName,
}: {
  defaultSpace: DebateSpace;
  topics: Topic[];
  signedIn: boolean;
  authorName?: string | null;
}) {
  const [state, formAction] = useActionState(createDebate, EMPTY_STATE);
  const [space, setSpace] = useState<DebateSpace>(defaultSpace);
  const activeDomain = domainOfSpace(space).value;

  return (
    <form action={formAction} className="mt-10">
      <input type="hidden" name="space" value={space} />

      <fieldset>
        <legend className="mb-2 block text-sm font-medium">
          Dans quel domaine ?
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {DOMAINS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSpace(option.defaultSpace)}
              aria-pressed={activeDomain === option.value}
              className={`rounded-card border p-4 text-left transition-colors ${
                activeDomain === option.value
                  ? "border-[var(--accent)] bg-[var(--surface-secondary)]"
                  : "border-[var(--border)] hover:border-[var(--foreground)]"
              }`}
            >
              <span className="display-md block text-lg">{option.label}</span>
              <span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">
                {option.question}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <aside className="mt-8 flex items-start gap-4 rounded-card border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--background)] text-[var(--accent)]">
          <LightbulbIcon size={20} weight="duotone" />
        </span>
        <div>
          <p className="text-sm font-semibold">Aide à la formulation</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
            Une bonne question fait réagir et donne envie d&apos;expliquer
            pourquoi. Elle révèle les positions, mais aussi leurs conditions et
            leurs nuances.
          </p>
        </div>
      </aside>

      <Field
        id="question"
        label="Votre question"
        error={state.fieldErrors?.question}
        hint="Elle doit pouvoir se trancher par oui ou par non."
        className="mt-6"
      >
        <input
          id="question"
          name="question"
          required
          minLength={12}
          maxLength={180}
          placeholder="Faut-il conditionner la réforme à une hausse du tarif horaire ?"
          className={fieldClass}
        />
      </Field>

      <Field
        id="context"
        label="Contexte"
        optional
        error={state.fieldErrors?.context}
        hint="Ce qu'il faut savoir avant de voter : un chiffre, une date, une source."
        className="mt-6"
      >
        <textarea
          id="context"
          name="context"
          rows={5}
          maxLength={2000}
          className={`${fieldClass} resize-y`}
        />
      </Field>

      <div className="mt-8">
        <TopicPicker topics={topics} />
      </div>

      {signedIn ? (
        <p className="mt-8 text-sm text-[var(--muted)]">
          Question posée au nom de {authorName ?? "votre compte"}.
        </p>
      ) : (
        <GuestIdentity errors={state.fieldErrors} />
      )}

      <FormFooter
        state={state}
        label="Proposer ce débat"
        pendingLabel="Envoi..."
        icon={<PaperPlaneTiltIcon size={16} weight="fill" />}
        disclaimer
      />
    </form>
  );
}
