"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { TrashIcon } from "@phosphor-icons/react/dist/ssr";
import { changeRole, deleteMember } from "@/lib/actions/moderation";
import { fieldClass } from "@/components/form/primitives";
import { ROLE_LABEL, type AppRole } from "@/lib/constants";

const ROLES = Object.keys(ROLE_LABEL) as AppRole[];

function SubmitText({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--foreground)] disabled:opacity-50"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

function SubmitDanger() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-[var(--danger)] px-3 py-1.5 text-xs font-semibold text-[var(--danger-foreground)] transition-transform active:scale-[0.97] disabled:opacity-50"
    >
      {pending ? "Suppression..." : "Confirmer"}
    </button>
  );
}

/**
 * Actions sur un compte. Elles sont masquees pour l'administrateur connecte :
 * on ne se retrograde ni ne se supprime soi-meme.
 */
export function MemberActions({
  id,
  role,
  self,
}: {
  id: string;
  role: AppRole;
  self: boolean;
}) {
  const [next, setNext] = useState<AppRole>(role);
  const [confirming, setConfirming] = useState(false);

  if (self) {
    return (
      <p className="data text-xs text-[var(--muted)]">Votre compte</p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={changeRole} className="flex items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <label htmlFor={`role-${id}`} className="sr-only">
          Rôle
        </label>
        <select
          id={`role-${id}`}
          name="role"
          value={next}
          onChange={(e) => setNext(e.target.value as AppRole)}
          className={`${fieldClass} h-9 w-auto py-0 text-xs`}
        >
          {ROLES.map((value) => (
            <option key={value} value={value}>
              {ROLE_LABEL[value]}
            </option>
          ))}
        </select>
        {next !== role ? (
          <SubmitText label="Appliquer" pendingLabel="..." />
        ) : null}
      </form>

      {confirming ? (
        <form action={deleteMember} className="flex items-center gap-2">
          <input type="hidden" name="id" value={id} />
          <SubmitDanger />
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="text-xs font-medium text-[var(--muted)] underline underline-offset-4"
          >
            Annuler
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[color-mix(in_oklab,var(--danger)_10%,transparent)]"
        >
          <TrashIcon size={14} weight="bold" />
          Supprimer
        </button>
      )}
    </div>
  );
}
