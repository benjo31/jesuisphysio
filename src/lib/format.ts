import { PROFESSION_LABEL } from "./constants";
import type { Byline, Profile } from "./types";

const dateFmt = new Intl.DateTimeFormat("fr-CH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortFmt = new Intl.DateTimeFormat("fr-CH", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  return dateFmt.format(new Date(value));
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return "";
  return shortFmt.format(new Date(value));
}

export function formatRelative(value: string | null | undefined): string {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `il y a ${d} j`;
  return formatShortDate(value);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("fr-CH").format(n);
}

export function percent(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

/** Nom d'auteur affichable, qu'il vienne d'un compte ou d'une contribution libre. */
export function byline(input: {
  author?: Profile | null;
  guest_pseudonym?: string | null;
  guest_profession?: Byline["profession"];
}): Byline {
  const { author, guest_pseudonym, guest_profession } = input;

  if (author) {
    const full = [author.first_name, author.last_name]
      .filter(Boolean)
      .join(" ")
      .trim();
    return {
      name: author.pseudonym || full || "Contributeur",
      profession: author.profession,
      pseudonym: author.pseudonym,
      isGuest: false,
    };
  }

  return {
    name: guest_pseudonym || "Contributeur",
    profession: guest_profession ?? null,
    pseudonym: guest_pseudonym ?? null,
    isGuest: true,
  };
}

export function professionLabel(p: Byline["profession"]): string | null {
  return p ? PROFESSION_LABEL[p] : null;
}

export function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 210));
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function excerptFrom(body: string, max = 180): string {
  const flat = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}...` : flat;
}
