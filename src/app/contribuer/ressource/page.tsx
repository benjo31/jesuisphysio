import type { Metadata } from "next";
import { ContributeShell } from "@/components/form/contribute-shell";
import { ResourceForm } from "@/components/form/resource-form";
import { getSession } from "@/lib/auth";
import { isStaffRole } from "@/lib/constants";
import { listTopics } from "@/lib/data/resources";
import { byline } from "@/lib/format";

export const metadata: Metadata = {
  title: "Déposer une ressource",
  description:
    "Ajouter un PDF, une vidéo, une image ou un lien à la bibliothèque commune de #jesuisphysio.",
};

export default async function ContribuerRessourcePage() {
  const [session, topics] = await Promise.all([getSession(), listTopics()]);
  const staff = isStaffRole(session?.profile?.role);
  const name = session?.profile ? byline({ author: session.profile }).name : null;

  return (
    <ContributeShell
      title="Déposer une ressource"
      lead="Un document officiel, une vidéo, une affiche à imprimer. Tout ce qui aide à comprendre la réforme ou à en parler autour de soi."
      notice={
        staff
          ? "Votre rôle publie la ressource immédiatement."
          : "Un modérateur vérifie la source avant publication."
      }
    >
      <ResourceForm
        topics={topics}
        signedIn={Boolean(session)}
        authorName={name}
      />
    </ContributeShell>
  );
}
