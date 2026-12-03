import type { Metadata } from "next";
import Link from "next/link";
import { ProfileForm } from "@/components/form/profile-form";
import { Container } from "@/components/ui/container";
import { requireSession } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";
import { signOut } from "@/lib/actions/account";

export const metadata: Metadata = {
  title: "Mon profil",
  robots: { index: false },
};

export default async function ProfilPage() {
  const session = await requireSession("/compte/profil");
  const profile = session.profile;

  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <h1 className="display text-3xl sm:text-4xl">Mon profil</h1>
          <p className="data mt-3 text-xs text-[var(--muted)]">
            {ROLE_LABEL[profile?.role ?? "member"]} · {session.email}
          </p>
        </div>
        <Link
          href="/compte/contributions"
          className="inline-flex h-10 items-center rounded-full border border-[var(--border)] px-4 text-sm font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Mes contributions
        </Link>
      </div>

      <ProfileForm
        defaults={{
          firstName: profile?.first_name ?? "",
          lastName: profile?.last_name ?? "",
          pseudonym: profile?.pseudonym ?? "",
          profession: profile?.profession ?? "physio",
          bio: profile?.bio ?? "",
        }}
      />

      <form
        action={signOut}
        className="mt-12 border-t border-[var(--border)] pt-6"
      >
        <button
          type="submit"
          className="text-sm text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--danger)]"
        >
          Se déconnecter
        </button>
      </form>
    </Container>
  );
}
