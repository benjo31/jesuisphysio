"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import {
  CheckIcon,
  ProhibitIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr";
import { decide } from "@/lib/actions/moderation";
import { fieldClass } from "@/components/form/primitives";

export type ReviewEntity = "articles" | "debates" | "resources" | "comments";

const buttonBase =
  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-transform active:scale-[0.97] disabled:opacity-50";

function ActionButton({
  label,
  icon,
  tone,
}: {
  label: string;
  icon: React.ReactNode;
  tone: "approve" | "reject" | "delete";
}) {
  const { pending } = useFormStatus();

  const style =
    tone === "approve"
      ? "bg-[var(--accent)] text-[var(--accent-foreground)] hover:brightness-110"
      : tone === "reject"
        ? "border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--foreground)]"
        : "text-[var(--danger)] hover:bg-[color-mix(in_oklab,var(--danger)_10%,transparent)]";

  return (
    <button type="submit" disabled={pending} className={`${buttonBase} ${style}`}>
      {icon}
      {pending ? "..." : label}
    </button>
  );
}

/**
 * Trois decisions : publier, refuser (avec motif facultatif) et supprimer.
 * Le motif ne s'ouvre qu'a la demande pour garder la file lisible.
 */
export function ReviewActions({
  entity,
  id,
  status,
}: {
  entity: ReviewEntity;
  id: string;
  status: "pending" | "approved" | "rejected";
}) {
  const [rejecting, setRejecting] = useState(false);

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-4">
      <div className="flex flex-wrap items-center gap-2">
        {status !== "approved" ? (
          <form action={decide}>
            <input type="hidden" name="entity" value={entity} />
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="action" value="approve" />
            <ActionButton
              label="Publier"
              tone="approve"
              icon={<CheckIcon size={15} weight="bold" />}
            />
          </form>
        ) : null}

        {status !== "rejected" ? (
          <button
            type="button"
            onClick={() => setRejecting((open) => !open)}
            aria-expanded={rejecting}
            className={`${buttonBase} border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--foreground)]`}
          >
            {rejecting ? (
              <XIcon size={15} weight="bold" />
            ) : (
              <ProhibitIcon size={15} weight="bold" />
            )}
            {rejecting ? "Annuler" : "Refuser"}
          </button>
        ) : null}

        <form action={decide} className="ml-auto">
          <input type="hidden" name="entity" value={entity} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="action" value="delete" />
          <ActionButton
            label="Supprimer"
            tone="delete"
            icon={<TrashIcon size={15} weight="bold" />}
          />
        </form>
      </div>

      {rejecting ? (
        <form action={decide} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input type="hidden" name="entity" value={entity} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="action" value="reject" />
          <label htmlFor={`reason-${id}`} className="sr-only">
            Motif du refus
          </label>
          <input
            id={`reason-${id}`}
            name="reason"
            maxLength={300}
            placeholder="Motif transmis à l'auteur (facultatif)"
            className={`${fieldClass} sm:flex-1`}
          />
          <ActionButton
            label="Confirmer le refus"
            tone="reject"
            icon={<ProhibitIcon size={15} weight="bold" />}
          />
        </form>
      ) : null}
    </div>
  );
}
