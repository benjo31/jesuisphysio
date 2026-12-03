import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/form/signup-form";
import { Container } from "@/components/ui/container";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Créer un compte",
  description:
    "Rejoindre la plateforme collaborative des physiothérapeutes romands. Gratuit, sans engagement.",
};

type Props = {
  searchParams: Promise<{ suite?: string }>;
};

function safeNext(raw?: string): string {
  return raw?.startsWith("/") && !raw.startsWith("//") ? raw : "/";
}

export default async function InscriptionPage({ searchParams }: Props) {
  const [{ suite }, session] = await Promise.all([searchParams, getSession()]);
  const next = safeNext(suite);

  if (session) redirect(next);

  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <h1 className="display text-3xl sm:text-4xl">Créer un compte</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-[var(--muted)]">
        Gratuit et sans engagement. Il permet de signer vos textes, de les
        retrouver et de les modifier tant qu&apos;ils sont en relecture.
      </p>

      <SignUpForm next={next} />

      <p className="mt-8 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        Déjà inscrit ?{" "}
        <Link
          href={`/compte/connexion?suite=${encodeURIComponent(next)}`}
          className="font-semibold text-[var(--foreground)] underline decoration-[var(--accent)] decoration-2 underline-offset-4"
        >
          Se connecter
        </Link>
      </p>
    </Container>
  );
}
