"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react/dist/ssr";
import { deleteArticle } from "@/lib/actions/contributions";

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

export function ArticleRowActions({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <form action={deleteArticle} className="flex items-center gap-2">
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
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/compte/contributions/${id}/modifier`}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
      >
        <PencilSimpleIcon size={14} weight="bold" />
        Modifier
      </Link>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[color-mix(in_oklab,var(--danger)_10%,transparent)]"
      >
        <TrashIcon size={14} weight="bold" />
        Supprimer
      </button>
    </div>
  );
}
