import type { Metadata } from "next";
import { ContributeShell } from "@/components/form/contribute-shell";
import { DebateForm } from "@/components/form/debate-form";
import { getSession } from "@/lib/auth";
import { getSpace, isStaffRole, type DebateSpace } from "@/lib/constants";
import { listTopics } from "@/lib/data/resources";
import { byline } from "@/lib/format";

export const metadata: Metadata = {
  title: "Lancer un débat",
  description:
    "Poser une question à la profession dans l'un des trois domaines : exercer la physiothérapie, soigner et être soigné, faire évoluer le système de santé.",
};

type Props = {
  searchParams: Promise<{ espace?: string }>;
};

export default async function ContribuerDebatPage({ searchParams }: Props) {
  const { espace } = await searchParams;
  const [session, topics] = await Promise.all([getSession(), listTopics()]);
  const staff = isStaffRole(session?.profile?.role);
  const name = session?.profile ? byline({ author: session.profile }).name : null;

  const defaultSpace: DebateSpace = getSpace(espace ?? "")?.value ?? "profession";

  return (
    <ContributeShell
      title="Lancer un débat"
      lead="Une bonne question se tranche par oui ou par non, et laisse la place aux arguments. Les autres pourront voter puis expliquer pourquoi."
      notice={
        staff
          ? "Votre rôle ouvre le débat immédiatement au vote."
          : "Un modérateur vérifie la formulation avant d'ouvrir le vote."
      }
    >
      <DebateForm
        defaultSpace={defaultSpace}
        topics={topics}
        signedIn={Boolean(session)}
        authorName={name}
      />
    </ContributeShell>
  );
}
