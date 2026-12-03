import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/form/signin-form";
import { Container } from "@/components/ui/container";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Se connecter",
  description: "Accéder à votre compte #jesuisphysio.",
  robots: { index: false },
};

type Props = {
  searchParams: Promise<{ suite?: string }>;
};

function safeNext(raw?: string): string {
  return raw?.startsWith("/") && !raw.startsWith("//")
    ? raw
    : "/compte/contributions";
}

export default async function ConnexionPage({ searchParams }: Props) {
  const [{ suite }, session] = await Promise.all([searchParams, getSession()]);
  const next = safeNext(suite);

  if (session) redirect(next);

  return (
    <Container size="narrow" className="max-w-xl py-12 sm:py-16">
      <h1 className="display text-3xl sm:text-4xl">Se connecter</h1>
      <p className="mt-4 leading-relaxed text-[var(--muted)]">
        Le compte sert à retrouver vos contributions et à signer de votre nom.
        Voter et commenter reste possible sans.
      </p>

      <SignInForm next={next} />

      <p className="mt-8 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        Pas encore de compte ?{" "}
        <Link
          href={`/compte/inscription?suite=${encodeURIComponent(next)}`}
          className="font-semibold text-[var(--foreground)] underline decoration-[var(--accent)] decoration-2 underline-offset-4"
        >
          Créer un compte
        </Link>
      </p>
    </Container>
  );
}
