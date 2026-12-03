import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Merci",
  description: "Votre contribution a bien été envoyée à la relecture.",
  robots: { index: false },
};

const KINDS = {
  actualite: {
    title: "Votre actualité est partie",
    lead: "Un modérateur la relit, corrige les coquilles si besoin, puis la publie. Vous la retrouverez dans les actualités.",
    href: "/actualites",
    label: "Voir les actualités",
  },
  "actualite-maj": {
    title: "Vos modifications sont parties",
    lead: "Votre actualité repasse en relecture : un modérateur valide les changements avant de la republier.",
    href: "/compte/contributions",
    label: "Mes contributions",
  },
  debat: {
    title: "Votre question est partie",
    lead: "Un modérateur vérifie qu'elle se tranche bien par oui ou par non, puis l'ouvre au vote dans l'espace choisi.",
    href: "/debats",
    label: "Voir les débats",
  },
  ressource: {
    title: "Votre ressource est partie",
    lead: "Un modérateur vérifie la source et le format, puis l'ajoute à la bibliothèque commune.",
    href: "/ressources",
    label: "Voir les ressources",
  },
} as const;

type Kind = keyof typeof KINDS;

type Props = {
  searchParams: Promise<{ type?: string }>;
};

export default async function MerciPage({ searchParams }: Props) {
  const { type } = await searchParams;
  const kind = KINDS[(type ?? "") as Kind] ?? KINDS.actualite;

  return (
    <Container size="narrow" className="flex min-h-[70dvh] items-center py-16">
      <div className="w-full">
        <CheckCircleIcon
          size={40}
          weight="duotone"
          className="text-[var(--accent)]"
        />
        <h1 className="display mt-6 text-3xl sm:text-4xl">{kind.title}</h1>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[var(--muted)]">
          {kind.lead}
        </p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Si vous avez laissé un email, vous recevrez un message dès la
          publication. Rien d&apos;autre ne vous sera envoyé.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href={kind.href}
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            {kind.label}
          </Link>
          <Link
            href="/contribuer"
            className="inline-flex h-11 items-center rounded-full border border-[var(--border)] px-5 text-sm font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Contribuer encore
          </Link>
        </div>
      </div>
    </Container>
  );
}
