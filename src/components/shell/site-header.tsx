import Link from "next/link";
import { getSession } from "@/lib/auth";
import { isStaffRole } from "@/lib/constants";
import { getPendingCounts } from "@/lib/data/stats";
import { HeaderNav } from "./header-nav";
import { AccountMenu } from "./account-menu";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

export async function SiteHeader() {
  const session = await getSession();
  const profile = session?.profile ?? null;
  const staff = isStaffRole(profile?.role);

  // Compteur de moderation : seul le staff le voit, inutile de le calculer sinon.
  const pending = staff ? (await getPendingCounts()).total : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 sm:px-6 lg:h-[68px] lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-full outline-offset-4"
          aria-label="Accueil #jesuisphysio"
        >
          <Wordmark />
        </Link>

        <HeaderNav />

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/contribuer"
            className="inline-flex rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97] sm:px-4 sm:py-2 sm:text-sm"
          >
            Contribuer
          </Link>
          <ThemeToggle />
          <AccountMenu
            profile={profile}
            isStaff={staff}
            signedIn={Boolean(session)}
            pending={pending}
          />
        </div>
      </div>
    </header>
  );
}
