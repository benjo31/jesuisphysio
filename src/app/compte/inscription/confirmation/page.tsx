import type { Metadata } from "next";
import Link from "next/link";
import { EnvelopeSimpleIcon, CheckCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Confirmez votre email",
  description: "Un lien de confirmation vient de vous être envoyé.",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return (
    <Container size="narrow" className="flex min-h-[70dvh] items-center py-16">
      <div className="w-full">
        <CheckCircleIcon
          size={40}
          weight="duotone"
          className="text-[var(--accent)]"
        />
        <h1 className="display mt-6 text-3xl sm:text-4xl">
          Confirmation d&apos;email envoyée
        </h1>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[var(--muted)]">
          Votre compte est créé. Ouvrez le message que nous venons de vous
          envoyer et cliquez sur le lien de confirmation pour activer votre
          accès.
        </p>

        <div className="mt-8 flex max-w-xl items-start gap-3 rounded-2xl border border-[var(--border)] p-5">
          <EnvelopeSimpleIcon
            size={22}
            weight="duotone"
            className="mt-0.5 shrink-0 text-[var(--accent)]"
          />
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Pensez à regarder vos courriers indésirables si l&apos;email
            n&apos;apparaît pas dans votre boîte de réception d&apos;ici quelques
            minutes.
          </p>
        </div>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/compte/connexion"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Aller à la connexion
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full border border-[var(--border)] px-5 text-sm font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </Container>
  );
}
