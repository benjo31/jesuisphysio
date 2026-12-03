"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { PROFESSIONS } from "@/lib/constants";
import type { FormState } from "@/lib/actions/form-state";
import { randomPseudonym } from "@/lib/pseudonym";

export const fieldClass =
  "w-full rounded-xl border border-[var(--field-border)] bg-[var(--field-background)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
        {optional ? (
          <span className="ml-1.5 font-normal text-[var(--muted)]">
            facultatif
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-[var(--danger)]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Bloc identite des contributeurs sans compte : pseudonyme pre-rempli,
 * profession (statistique) et email facultatif pour etre prevenu.
 */
export function GuestIdentity({
  errors,
  emailHint = "Pour être prévenu dès la publication. Jamais affiché.",
}: {
  errors?: Record<string, string>;
  emailHint?: string;
}) {
  const [pseudo, setPseudo] = useState("");

  // Genere cote client uniquement : evite un ecart d'hydratation.
  useEffect(() => setPseudo(randomPseudonym()), []);

  return (
    <fieldset className="mt-8 rounded-card border border-[var(--border)] p-5">
      <legend className="px-2 text-sm font-semibold">Qui signe ?</legend>
      <p className="text-sm text-[var(--muted)]">
        Vous contribuez sans compte. Un pseudonyme vous est proposé, changez-le
        si vous voulez.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field
          id="pseudonym"
          label="Pseudonyme"
          error={errors?.pseudonym}
          hint="Affiché à la place de votre nom."
        >
          <div className="flex gap-2">
            <input
              id="pseudonym"
              name="pseudonym"
              required
              maxLength={40}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              className={fieldClass}
            />
            <button
              type="button"
              onClick={() => setPseudo(randomPseudonym())}
              aria-label="Proposer un autre pseudonyme"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--field-border)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowsClockwiseIcon size={16} weight="bold" />
            </button>
          </div>
        </Field>

        <Field
          id="guestProfession"
          label="Vous êtes"
          hint="Statistique uniquement, affiché à côté de votre pseudo."
        >
          <select
            id="guestProfession"
            name="guestProfession"
            defaultValue="physio"
            className={fieldClass}
          >
            {PROFESSIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="email"
          label="Email"
          optional
          error={errors?.email}
          hint={emailHint}
          className="sm:col-span-2"
        >
          <input
            id="email"
            name="email"
            type="email"
            placeholder="vous@exemple.ch"
            className={fieldClass}
          />
        </Field>
      </div>
    </fieldset>
  );
}

/**
 * Rappel affiche sur chaque formulaire de publication : responsabilite de
 * l'auteur et respect des droits/sources, meme apres moderation.
 */
export function PublishDisclaimer({ className = "" }: { className?: string }) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-card border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-xs leading-relaxed text-[var(--muted)] ${className}`}
    >
      <InfoIcon
        size={16}
        weight="fill"
        className="mt-0.5 shrink-0 text-[var(--accent)]"
      />
      <span>
        Contenus publiés sous la responsabilité de leurs auteurs, même après
        modération. Veillez à être en possession des droits et citez vos
        éventuelles sources.
      </span>
    </p>
  );
}

export function FormFooter({
  state,
  label,
  pendingLabel,
  icon,
  disclaimer = false,
}: {
  state: FormState;
  label: string;
  pendingLabel: string;
  icon?: ReactNode;
  disclaimer?: boolean;
}) {
  return (
    <div className="mt-8 border-t border-[var(--border)] pt-6">
      {disclaimer ? <PublishDisclaimer className="mb-5" /> : null}
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton label={label} pendingLabel={pendingLabel} icon={icon} />
        {state.message ? (
          <p
            className={`flex items-center gap-2 text-sm ${
              state.ok ? "text-[var(--success)]" : "text-[var(--danger)]"
            }`}
            role="status"
          >
            {state.ok ? (
              <CheckCircleIcon size={16} weight="fill" />
            ) : (
              <WarningCircleIcon size={16} weight="fill" />
            )}
            {state.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function SubmitButton({
  label,
  pendingLabel,
  icon,
}: {
  label: string;
  pendingLabel: string;
  icon?: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97] disabled:opacity-60"
    >
      {icon}
      {pending ? pendingLabel : label}
    </button>
  );
}

/** Champ fichier stylise, avec le nom du fichier choisi. */
export function FileField({
  id,
  name,
  accept,
  label,
  hint,
  error,
  onFile,
}: {
  id: string;
  name: string;
  accept: string;
  label: string;
  hint?: string;
  error?: string;
  onFile?: (file: File | null) => void;
}) {
  const [filename, setFilename] = useState<string | null>(null);

  return (
    <Field id={id} label={label} optional hint={hint} error={error}>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--field-border)] px-3.5 py-3 text-sm transition-colors hover:border-[var(--accent)]"
      >
        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-semibold">
          Choisir un fichier
        </span>
        <span className="truncate text-[var(--muted)]">
          {filename ?? "Aucun fichier sélectionné"}
        </span>
      </label>
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setFilename(file?.name ?? null);
          onFile?.(file);
        }}
      />
    </Field>
  );
}
