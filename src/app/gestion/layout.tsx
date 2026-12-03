import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { QueueNav, type QueueLink } from "@/components/gestion/queue-nav";
import { requireStaff } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";
import { getPendingCounts } from "@/lib/data/stats";

export const metadata: Metadata = {
  title: { default: "Gestion", template: "%s | Gestion" },
  robots: { index: false, follow: false },
};

// Les files d'attente changent a chaque decision : jamais de cache.
export const dynamic = "force-dynamic";

export default async function GestionLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireStaff();
  const counts = await getPendingCounts();

  const links: QueueLink[] = [
    { href: "/gestion", label: "Vue d'ensemble", count: counts.total },
    { href: "/gestion/actualites", label: "Actualités", count: counts.articles },
    { href: "/gestion/debats", label: "Débats", count: counts.debates },
    { href: "/gestion/ressources", label: "Ressources", count: counts.resources },
    {
      href: "/gestion/commentaires",
      label: "Arguments",
      count: counts.comments,
    },
  ];

  if (session.profile?.role === "admin") {
    links.push({ href: "/gestion/comptes", label: "Comptes" });
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker mb-3">
            {ROLE_LABEL[session.profile?.role ?? "member"]}
          </p>
          <h1 className="display text-3xl sm:text-4xl">Gestion</h1>
        </div>
        <p className="data text-xs text-[var(--muted)]">
          {counts.total > 0
            ? `${counts.total} élément${counts.total > 1 ? "s" : ""} en attente`
            : "File à jour"}
        </p>
      </div>

      <QueueNav links={links} />

      {children}
    </Container>
  );
}
