"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  PaperPlaneTiltIcon,
} from "@phosphor-icons/react/dist/ssr";
import { commentAction, type ActionState } from "@/lib/actions/debates";
import { PROFESSIONS, type VoteChoice } from "@/lib/constants";
import { randomPseudonym } from "@/lib/pseudonym";
import { PublishDisclaimer } from "@/components/form/primitives";

const INITIAL: ActionState = { ok: false };

const field =
  "w-full rounded-xl border border-[var(--field-border)] bg-[var(--field-background)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

export function ArgumentForm({
  debateId,
  path,
  myVote,
  signedIn,
  authorName,
}: {
  debateId: string;
  path: string;
  myVote: VoteChoice | null;
  signedIn: boolean;
  authorName?: string | null;
}) {
  const [state, formAction] = useActionState(commentAction, INITIAL);
  const [side, setSide] = useState<VoteChoice | "">(myVote ?? "");
  const [pseudo, setPseudo] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Pseudo genere cote client uniquement : evite un ecart d'hydratation.
  useEffect(() => {
    if (!signedIn) setPseudo(randomPseudonym());
  }, [signedIn]);

  // Apres un vote, pre-selectionne le camp defendu pour ne pas le ressaisir.
  useEffect(() => {
    if (myVote) setSide(myVote);
  }, [myVote]);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-card border border-[var(--border)] p-5 sm:p-6"
      id="argumenter"
    >
      <h3 className="display-md text-lg">Ajouter votre argument</h3>
      <p className="mt-1.5 text-sm text-[var(--muted)]">
        {signedIn
          ? `Vous publiez en tant que ${authorName ?? "membre"}. Chaque argument est relu avant publication.`
          : "Pas besoin de compte. Chaque argument est relu avant publication."}
      </p>

      <input type="hidden" name="debateId" value={debateId} />
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="choice" value={side} />

      <fieldset className="mt-5">
        <legend className="kicker">Vous défendez</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(["oui", "non", ""] as const).map((value) => (
            <button
              key={value || "neutre"}
              type="button"
              onClick={() => setSide(value)}
              aria-pressed={side === value}
              className={`h-9 rounded-full border px-4 text-sm font-medium transition-colors ${
                side === value
                  ? value === "oui"
                    ? "border-oui bg-oui text-[var(--background)]"
                    : value === "non"
                      ? "border-non bg-non text-[var(--background)]"
                      : "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {value === "oui" ? "Oui" : value === "non" ? "Non" : "Autre"}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor="body" className="mb-2 block text-sm font-medium">
          Votre argument
        </label>
        <textarea
          id="body"
          name="body"
          rows={5}
          required
          minLength={20}
          maxLength={2500}
          placeholder="Ce que vous constatez sur le terrain, un chiffre, une expérience précise..."
          className={`${field} resize-y`}
          aria-describedby="body-help"
        />
        <p id="body-help" className="mt-1.5 text-xs text-[var(--muted)]">
          {state.fieldErrors?.body ?? "20 caractères minimum, 2500 maximum."}
        </p>
      </div>

      {!signedIn ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pseudonym" className="mb-2 block text-sm font-medium">
              Pseudonyme
            </label>
            <div className="flex gap-2">
              <input
                id="pseudonym"
                name="pseudonym"
                required
                maxLength={40}
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                className={field}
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
            {state.fieldErrors?.pseudonym ? (
              <p className="mt-1.5 text-xs text-[var(--danger)]">
                {state.fieldErrors.pseudonym}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="guestProfession"
              className="mb-2 block text-sm font-medium"
            >
              Vous êtes
            </label>
            <select
              id="guestProfession"
              name="guestProfession"
              defaultValue="physio"
              className={field}
            >
              {PROFESSIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Statistique uniquement, affiché à côté de votre pseudo.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email <span className="text-[var(--muted)]">(facultatif)</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="pour être prévenu de la publication"
              className={field}
            />
          </div>
        </div>
      ) : null}

      <PublishDisclaimer className="mt-6" />

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <SubmitButton />
        {state.message ? (
          <p
            className={`flex items-center gap-2 text-sm ${
              state.ok ? "text-[var(--success)]" : "text-[var(--danger)]"
            }`}
            role="status"
          >
            {state.ok ? <CheckCircleIcon size={16} weight="fill" /> : null}
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97] disabled:opacity-60"
    >
      <PaperPlaneTiltIcon size={16} weight="fill" />
      {pending ? "Envoi..." : "Publier mon argument"}
    </button>
  );
}
