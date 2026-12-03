export type NavItem = {
  href: string;
  label: string;
  /** libelle court pour la barre mobile */
  short: string;
  description: string;
};

export const NAV: NavItem[] = [
  {
    href: "/actualites",
    label: "Actualités",
    short: "Actus",
    description: "Ce qui se passe autour de la réforme, raconté par la branche.",
  },
  {
    href: "/ressources",
    label: "Ressources",
    short: "Ressources",
    description: "Documents, vidéos et modèles à réutiliser librement.",
  },
  {
    href: "/debats",
    label: "Débats",
    short: "Débats",
    description: "Trois espaces, une question par débat, deux positions.",
  },
  {
    href: "/a-propos",
    label: "À propos",
    short: "À propos",
    description: "Qui porte la campagne et comment y participer.",
  },
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
