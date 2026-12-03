export type NavItem = {
  href: string;
  label: string;
  /** libelle court pour la barre mobile */
  short: string;
  description: string;
};

export const NAV: NavItem[] = [
  {
    href: "/",
    label: "Accueil",
    short: "Accueil",
    description: "Le sujet du moment, les débats en cours et les dernières publications.",
  },
  {
    href: "/actualites",
    label: "Actualités",
    short: "Actus",
    description: "Ce qui vient de se passer, classé par thématique et par type.",
  },
  {
    href: "/debats",
    label: "Débats",
    short: "Débats",
    description: "Une question précise, des points de vue argumentés.",
  },
  {
    href: "/ressources",
    label: "Ressources",
    short: "Ressources",
    description: "Documents, données, analyses et outils à retrouver dans la durée.",
  },
  {
    href: "/jsp",
    label: "JSP",
    short: "JSP",
    description: "Identité, principes fondateurs, engagement et histoire du collectif.",
  },
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
