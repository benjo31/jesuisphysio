import Link from "next/link";
import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  icon,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-card border border-dashed border-[var(--border)] px-6 py-14 text-center">
      {icon ? (
        <div className="mx-auto mb-4 grid size-11 place-items-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
          {icon}
        </div>
      ) : null}
      <p className="display-md text-lg">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
