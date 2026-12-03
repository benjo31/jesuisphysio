import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  ChatsCircleIcon,
  FolderOpenIcon,
  NewspaperIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Container, PageHeader } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { getSession } from "@/lib/auth";
import { isStaffRole } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contribuer",
  description:
    "Écrire une actualité, lancer un débat ou déposer une ressource. Avec ou sans compte, en quelques minutes.",
};

const OPTIONS = [
  {
    href: "/contribuer/actualite",
    icon: NewspaperIcon,
    title: "Écrire une actualité",
    lead: "Un témoignage, une analyse, un compte rendu de séance. Texte libre, avec images et liens.",
    meta: "10 à 20 minutes",
  },
  {
    href: "/contribuer/debat",
    icon: ChatsCircleIcon,
    title: "Lancer un débat",
    lead: "Une question à laquelle on répond par oui ou par non, dans l'un des trois espaces.",
    meta: "2 minutes",
  },
  {
    href: "/contribuer/ressource",
    icon: FolderOpenIcon,
    title: "Déposer une ressource",
    lead: "Un PDF, une vidéo, une image ou un lien utile, classé par thématique.",
    meta: "1 minute",
  },
];

export default async function ContribuerPage() {
  const session = await getSession();
  const staff = isStaffRole(session?.profile?.role);

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Contribuer"
        lead="La plateforme n'existe que par ce que vous y déposez. Pas de compte obligatoire : un pseudonyme suffit."
      />

      <div className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {OPTIONS.map((option, i) => (
          <Reveal key={option.href} delay={i * 0.06}>
            <Link
              href={option.href}
              className="group flex items-start gap-5 py-7 transition-colors sm:items-center sm:gap-7"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
                <option.icon size={20} weight="duotone" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="display-md block text-xl transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                  {option.title}
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-[var(--muted)]">
                  {option.lead}
                </span>
                <span className="data mt-2 block text-xs text-[var(--muted)]">
                  {option.meta}
                </span>
              </span>
              <ArrowRightIcon
                size={18}
                weight="bold"
                className="mt-1 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-1 sm:mt-0"
              />
            </Link>
          </Reveal>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-4 rounded-card bg-[var(--surface-secondary)] p-6 sm:flex-row sm:items-center sm:gap-6">
        <ShieldCheckIcon
          size={22}
          weight="duotone"
          className="shrink-0 text-[var(--accent)]"
        />
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          {staff ? (
            <>
              Votre rôle vous permet de publier directement, sans passer par la
              file de modération.
            </>
          ) : (
            <>
              Tout ce qui est déposé est relu par un modérateur avant
              publication. Laissez un email si vous voulez être prévenu.{" "}
              <Link
                href="/compte/inscription"
                className="font-semibold text-[var(--foreground)] underline decoration-[var(--accent)] decoration-2 underline-offset-4"
              >
                Créer un compte
              </Link>{" "}
              permet de retrouver et modifier vos contributions.
            </>
          )}
        </p>
      </div>
    </Container>
  );
}
