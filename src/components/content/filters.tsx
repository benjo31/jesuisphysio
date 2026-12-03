import Link from "next/link";
import {
  CaretDownIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react/dist/ssr";

/* Filtres partages Actualites / Ressources. Rendu serveur, sans JS :
   les groupes sont des <details> repliables, les liens portent l'etat
   dans l'URL. Le style reprend celui de la barre des Ressources. */

export function FilterGroup({
  label,
  children,
  open = false,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  open?: boolean;
  className?: string;
}) {
  return (
    <details open={open} className={`group/filter ${className}`}>
      <summary className="kicker flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        {label}
        <CaretDownIcon
          size={13}
          weight="bold"
          className="transition-transform group-open/filter:rotate-180"
        />
      </summary>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
        {children}
      </div>
    </details>
  );
}

export function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`flex shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-b lg:border-[var(--border)] lg:px-0 lg:py-2.5 ${
        active
          ? "border-[var(--accent)] text-[var(--accent)] lg:font-semibold"
          : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] lg:border-[var(--border)]"
      }`}
    >
      {children}
    </Link>
  );
}

export function Count({ value }: { value: number }) {
  return <span className="data shrink-0 text-[var(--muted)]">{value}</span>;
}

/** Champ de recherche en GET : conserve les autres filtres actifs. */
export function SearchBox({
  action,
  value,
  keep,
  placeholder,
}: {
  action: string;
  value?: string;
  keep: Record<string, string | undefined>;
  placeholder: string;
}) {
  return (
    <form action={action} role="search" className="relative">
      {Object.entries(keep).map(([key, v]) =>
        v ? <input key={key} type="hidden" name={key} value={v} /> : null,
      )}
      <MagnifyingGlassIcon
        size={17}
        weight="bold"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
      />
      <input
        type="search"
        name="q"
        defaultValue={value}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-12 w-full rounded-full border border-[var(--field-border)] bg-[var(--field-background)] pl-11 pr-28 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--accent)]"
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
      >
        Rechercher
      </button>
    </form>
  );
}

/* Periodes du filtre date, calculees sur la date de publication. */

export type Period = "mois" | "annee" | "anterieur";

export const PERIODS: { value: Period; label: string }[] = [
  { value: "mois", label: "30 derniers jours" },
  { value: "annee", label: "12 derniers mois" },
  { value: "anterieur", label: "Plus d'un an" },
];

export function parsePeriod(value: string | undefined): Period | undefined {
  return PERIODS.some((p) => p.value === value) ? (value as Period) : undefined;
}

export function inPeriod(dateIso: string, period: Period | undefined): boolean {
  if (!period) return true;
  const age = Date.now() - new Date(dateIso).getTime();
  const day = 24 * 60 * 60 * 1000;
  if (period === "mois") return age <= 30 * day;
  if (period === "annee") return age <= 365 * day;
  return age > 365 * day;
}

/** Recherche insensible a la casse et aux accents. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}
