"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type QueueLink = { href: string; label: string; count?: number };

/** Barre d'onglets de la gestion, defilable au doigt sur mobile. */
export function QueueNav({ links }: { links: QueueLink[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Sections de la gestion"
      className="no-scrollbar -mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max min-w-full gap-1 border-b border-[var(--border)]">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/gestion" && pathname.startsWith(`${link.href}/`));

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "border-[var(--accent)] text-[var(--foreground)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {link.label}
                {link.count ? (
                  <span className="data grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-semibold text-[var(--accent-foreground)]">
                    {link.count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
