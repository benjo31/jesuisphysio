import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";

/** Cadre commun aux trois formulaires de contribution. */
export function ContributeShell({
  title,
  lead,
  notice,
  children,
}: {
  title: string;
  lead: string;
  notice: ReactNode;
  children: ReactNode;
}) {
  return (
    <Container size="narrow" className="py-8 sm:py-12">
      <Link
        href="/contribuer"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeftIcon size={15} weight="bold" />
        Contribuer
      </Link>

      <h1 className="display mt-6 text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-[var(--muted)]">
        {lead}
      </p>

      <p className="mt-6 rounded-card bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--muted)]">
        {notice}
      </p>

      {children}
    </Container>
  );
}
