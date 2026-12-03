import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { STATUS_LABEL, type ContentStatus } from "@/lib/constants";
import { formatRelative, professionLabel } from "@/lib/format";
import type { Byline } from "@/lib/types";

const ORDER: ContentStatus[] = ["pending", "approved", "rejected"];

/** Filtre de statut : la file par defaut est "en attente". */
export function StatusFilter({
  basePath,
  current,
}: {
  basePath: string;
  current: ContentStatus;
}) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {ORDER.map((status) => {
        const active = status === current;
        return (
          <Link
            key={status}
            href={status === "pending" ? basePath : `${basePath}?statut=${status}`}
            aria-current={active ? "true" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "border-[var(--foreground)] text-[var(--foreground)]"
                : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {STATUS_LABEL[status]}
          </Link>
        );
      })}
    </div>
  );
}

export function parseStatus(value: string | undefined): ContentStatus {
  return value === "approved" || value === "rejected" ? value : "pending";
}

export function ReviewCard({
  title,
  href,
  status,
  author,
  createdAt,
  badges,
  reason,
  children,
  actions,
}: {
  title: string;
  href?: string;
  status: ContentStatus;
  author: Byline;
  createdAt: string;
  badges?: ReactNode;
  reason?: string | null;
  children?: ReactNode;
  actions: ReactNode;
}) {
  const profession = professionLabel(author.profession);

  return (
    <article className="rounded-card border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={status} />
        {badges}
      </div>

      <h2 className="display-md mt-3 text-lg">
        {href ? (
          <Link
            href={href}
            className="transition-colors hover:text-[var(--accent)]"
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </h2>

      <p className="data mt-1.5 text-xs text-[var(--muted)]">
        {author.name}
        {profession ? ` · ${profession}` : ""}
        {author.isGuest ? " · sans compte" : ""} · {formatRelative(createdAt)}
      </p>

      {children ? (
        <div className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          {children}
        </div>
      ) : null}

      {reason ? (
        <p className="mt-3 rounded-xl bg-[color-mix(in_oklab,var(--danger)_8%,transparent)] px-3 py-2 text-sm text-[var(--danger)]">
          Motif du refus : {reason}
        </p>
      ) : null}

      {actions}
    </article>
  );
}

export function ReviewList({ children }: { children: ReactNode }) {
  return <div className="mt-6 grid gap-4">{children}</div>;
}
