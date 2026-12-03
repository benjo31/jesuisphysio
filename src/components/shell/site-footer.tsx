import Link from "next/link";
import { DOMAINS, SITE, SOURCES } from "@/lib/constants";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-secondary)]">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              {SITE.tagline}
            </p>
            <Link
              href="/contribuer"
              className="mt-5 inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
            >
              Contribuer
            </Link>
          </div>

          <FooterCol title="Le site">
            <FooterLink href="/actualites">Actualités</FooterLink>
            <FooterLink href="/ressources">Ressources</FooterLink>
            <FooterLink href="/debats">Débats</FooterLink>
            <FooterLink href="/jsp">JSP</FooterLink>
          </FooterCol>

          <FooterCol title="Domaines de débat">
            {DOMAINS.map((domain) => (
              <FooterLink
                key={domain.value}
                href={`/debats?domaine=${domain.value}#liste`}
              >
                {domain.label}
              </FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Sources">
            <FooterLink href={SOURCES.rts.url} external>
              {SOURCES.rts.label}
            </FooterLink>
            <FooterLink href={SOURCES.campagne.url} external>
              Campagne #jesuisphysio
            </FooterLink>
            <FooterLink href="/compte/inscription">Créer un compte</FooterLink>
          </FooterCol>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>Plateforme collaborative des physiothérapeutes romands.</p>
          <p>
            Contenus publiés sous la responsabilité de leurs auteurs, après
            modération.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  children,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const className =
    "text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]";
  return (
    <li>
      {external ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className={className}
        >
          {children}
        </a>
      ) : (
        <Link href={href} className={className}>
          {children}
        </Link>
      )}
    </li>
  );
}
