import type { Metadata } from "next";
import { ArticleForm } from "@/components/form/article-form";
import { ContributeShell } from "@/components/form/contribute-shell";
import { getSession } from "@/lib/auth";
import { isStaffRole } from "@/lib/constants";
import { listTopics } from "@/lib/data/resources";
import { byline } from "@/lib/format";

export const metadata: Metadata = {
  title: "Écrire une actualité",
  description:
    "Proposer un témoignage, une analyse ou un compte rendu à la rédaction collaborative de #jesuisphysio.",
};

export default async function ContribuerActualitePage() {
  const session = await getSession();
  const staff = isStaffRole(session?.profile?.role);
  const name = session?.profile ? byline({ author: session.profile }).name : null;
  const topics = await listTopics();

  return (
    <ContributeShell
      title="Écrire une actualité"
      lead="Ce que vous voyez depuis votre cabinet vaut mieux qu'un communiqué. Racontez-le simplement, avec vos chiffres et vos exemples."
      notice={
        staff
          ? "Votre rôle publie directement l'article, sans relecture préalable."
          : "Un modérateur relit votre texte avant publication. Comptez un à deux jours."
      }
    >
      <ArticleForm signedIn={Boolean(session)} authorName={name} topics={topics} />
    </ContributeShell>
  );
}
