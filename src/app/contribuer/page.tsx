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
    lead: "Une information récente et datée : un fait, un témoignage, une analyse. 200 caractères minimum, classée par thématique et par type.",
    meta: "10 à 20 minutes",
  },
  {
    href: "/contribuer/debat",
    icon: ChatsCircleIcon,
    title: "Lancer un débat",
    lead: "Une question précise, dans l'un des trois domaines : exercer la physiothérapie, soigner et être soigné, faire évoluer le système de santé.",
    meta: "2 minutes",
  },
  {
    href: "/contribuer/ressource",
    icon: FolderOpenIcon,
    title: "Déposer une ressource",
    lead: "Un document, une étude, un outil ou un lien utile au-delà de sa date de publication, classé parmi les 13 thématiques communes.",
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

      <div className="mt-10 grid gap-6 border-b border-[var(--border)] pb-10 sm:grid-cols-3">
        <Rule
          title="Une thématique principale"
          text="Choisissez-la parmi les 13 thématiques communes, puis au besoin une seule thématique secondaire."
        />
        <Rule
          title="Un type de contenu"
          text="Étude et données, revue de presse, analyse, position ou communication, ressource pratique."
        />
        <Rule
          title="Une bonne question"
          text="Elle fait réagir et donne envie d'expliquer pourquoi. Elle révèle les positions, leurs conditions et leurs nuances."
        />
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

function Rule({ title, text }: { title: string; text: string }) {
  return (
    <div className="border-t border-[var(--foreground)] pt-4">
      <p className="display-md text-base">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
    </div>
  );
}
