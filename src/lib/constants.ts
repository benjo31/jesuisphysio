export const SITE = {
  name: "#jesuisphysio",
  tagline: "Une parole libre, issue du terrain",
  description:
    "#jesuisphysio, collectif indépendant de physiothérapeutes romands : suivre l'actualité de la profession, documenter et débattre pour faire entendre la voix du terrain.",
  locale: "fr_CH",
} as const;

export function siteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

/* -------------------------------------------------------------------------- */
/* Roles                                                                       */
/* -------------------------------------------------------------------------- */

export type AppRole = "admin" | "moderator" | "member";

export const ROLE_LABEL: Record<AppRole, string> = {
  admin: "Administrateur",
  moderator: "Modérateur",
  member: "Membre",
};

export function isStaffRole(role: AppRole | null | undefined): boolean {
  return role === "admin" || role === "moderator";
}

/* -------------------------------------------------------------------------- */
/* Professions (declaratif, a titre statistique)                               */
/* -------------------------------------------------------------------------- */

export type Profession = "physio" | "soignant" | "patient" | "autre";

export const PROFESSIONS: { value: Profession; label: string; hint: string }[] =
  [
    {
      value: "physio",
      label: "Physiothérapeute",
      hint: "Indépendant, salarié, assistant ou en formation",
    },
    {
      value: "soignant",
      label: "Autre soignant",
      hint: "Médecin, infirmier, ergothérapeute, ostéopathe...",
    },
    {
      value: "patient",
      label: "Patient",
      hint: "Vous êtes ou avez été suivi en physiothérapie",
    },
    { value: "autre", label: "Autre", hint: "Citoyen, élu, journaliste..." },
  ];

export const PROFESSION_LABEL: Record<Profession, string> = {
  physio: "Physiothérapeute",
  soignant: "Soignant",
  patient: "Patient",
  autre: "Autre",
};

/* -------------------------------------------------------------------------- */
/* Espaces de debat                                                            */
/* -------------------------------------------------------------------------- */

export type DebateSpace = "association" | "profession" | "patient" | "sante";

export const SPACES: {
  value: DebateSpace;
  label: string;
  support: string;
  supportOf: string;
  question: string;
  description: string;
}[] = [
  {
    value: "association",
    label: "Association",
    support: "Soutenir la vie associative",
    supportOf: "de la vie associative",
    question:
      "Comment construire une vie associative forte, représentative et capable de rassembler toute la profession ?",
    description:
      "Faire vivre les organisations, leur gouvernance et leur représentativité.",
  },
  {
    value: "profession",
    label: "Profession",
    support: "Soutenir la profession",
    supportOf: "de la profession",
    question:
      "Comment permettre aux physiothérapeutes d'exercer dans les meilleures conditions ?",
    description: "Construire la profession de demain.",
  },
  {
    value: "patient",
    label: "Patient",
    support: "Soutenir les patients",
    supportOf: "des patients",
    question: "Comment améliorer la santé et l'expérience des patients ?",
    description: "Centrer les discussions sur les besoins de la population.",
  },
  {
    value: "sante",
    label: "Santé",
    support: "Soutenir le système de santé",
    supportOf: "du système de santé",
    question: "Comment contribuer à un système plus performant et durable ?",
    description:
      "Positionner la physiothérapie comme acteur du système de santé suisse.",
  },
];

export const SPACE_LABEL: Record<DebateSpace, string> = {
  association: "Association",
  profession: "Profession",
  patient: "Patient",
  sante: "Santé",
};

export function getSpace(value: string) {
  return SPACES.find((s) => s.value === value);
}

/* -------------------------------------------------------------------------- */
/* Domaines de debat (architecture V3)                                         */
/* -------------------------------------------------------------------------- */

/*
 * Les trois domaines definissent l'angle d'un debat. En attendant la
 * migration de la base, chaque domaine regroupe un ou plusieurs des quatre
 * espaces stockes (colonne `space`) ; `defaultSpace` sert a l'enregistrement
 * d'un nouveau debat.
 */
export type DebateDomain = "exercer" | "soigner" | "systeme";

export const DOMAINS: {
  value: DebateDomain;
  number: number;
  label: string;
  short: string;
  question: string;
  spaces: DebateSpace[];
  defaultSpace: DebateSpace;
}[] = [
  {
    value: "exercer",
    number: 1,
    label: "Exercer la physiothérapie",
    short: "Exercer",
    question:
      "Dans quelles conditions voulons-nous exercer et faire évoluer la physiothérapie ?",
    spaces: ["profession", "association"],
    defaultSpace: "profession",
  },
  {
    value: "soigner",
    number: 2,
    label: "Soigner et être soigné",
    short: "Soigner",
    question: "Quels soins voulons-nous pouvoir proposer et recevoir ?",
    spaces: ["patient"],
    defaultSpace: "patient",
  },
  {
    value: "systeme",
    number: 3,
    label: "Faire évoluer le système de santé",
    short: "Système de santé",
    question:
      "Quelle place la physiothérapie doit-elle prendre dans le système de santé ?",
    spaces: ["sante"],
    defaultSpace: "sante",
  },
];

export function getDomain(value: string | undefined) {
  return DOMAINS.find((d) => d.value === value);
}

export function domainOfSpace(space: DebateSpace) {
  return DOMAINS.find((d) => d.spaces.includes(space)) ?? DOMAINS[0];
}

/** Un debat est ferme une fois sa date de fermeture passee. */
export function isDebateClosed(closesAt: string | null | undefined): boolean {
  return Boolean(closesAt && new Date(closesAt).getTime() < Date.now());
}

/* -------------------------------------------------------------------------- */
/* Etiquettes : groupes de themes                                              */
/* -------------------------------------------------------------------------- */

export type ThemeGroup =
  | "association"
  | "profession"
  | "patient"
  | "sante"
  | "autres";

export const THEME_GROUP_ORDER: ThemeGroup[] = [
  "association",
  "profession",
  "patient",
  "sante",
  "autres",
];

export const THEME_GROUP_LABEL: Record<ThemeGroup, string> = {
  association: "Association",
  profession: "Profession",
  patient: "Patient",
  sante: "Système de santé",
  autres: "Autres thèmes",
};

/* -------------------------------------------------------------------------- */
/* Type de contenu (actualites + ressources)                                   */
/* -------------------------------------------------------------------------- */

export type ContentType =
  | "revue_presse"
  | "etude_donnees"
  | "ressource"
  | "communication"
  | "discussion";

export const CONTENT_TYPES: {
  value: ContentType;
  label: string;
  blurb: string;
}[] = [
  // Libelles alignes sur l'architecture V3. Les valeurs techniques restent
  // celles de la base jusqu'a la migration (ressource -> Ressource pratique,
  // communication -> Position ou communication, discussion -> Analyse).
  {
    value: "etude_donnees",
    label: "Étude et données",
    blurb: "Recherche, statistiques, enquête ou rapport.",
  },
  {
    value: "revue_presse",
    label: "Revue de presse",
    blurb: "Contenu provenant d'un média externe.",
  },
  {
    value: "discussion",
    label: "Analyse",
    blurb: "Mise en perspective ou lecture critique.",
  },
  {
    value: "communication",
    label: "Position ou communication",
    blurb: "Prise de position, communiqué ou information officielle.",
  },
  {
    value: "ressource",
    label: "Ressource pratique",
    blurb: "Guide, outil, modèle ou support.",
  },
];

export const CONTENT_TYPE_LABEL: Record<ContentType, string> = {
  revue_presse: "Revue de presse",
  etude_donnees: "Étude et données",
  ressource: "Ressource pratique",
  communication: "Position ou communication",
  discussion: "Analyse",
};

/* -------------------------------------------------------------------------- */
/* Notre histoire (frise reutilisee A propos + Actualites)                     */
/* -------------------------------------------------------------------------- */

export const HISTORY: { year: string; text: string }[] = [
  {
    year: "2022",
    text: "Naissance de #jesuisphysio pour faire entendre la voix du terrain.",
  },
  {
    year: "2022",
    text: "Mobilisation à Lausanne autour des enjeux de la profession.",
  },
  {
    year: "2023",
    text: "Manifestation nationale à Berne et rapprochement avec physioswiss.",
  },
  {
    year: "2024",
    text: "Développement du dialogue entre professionnels, associations et partenaires.",
  },
  {
    year: "Aujourd'hui",
    text: "Une plateforme commune pour informer, débattre et construire l'avenir de la physiothérapie.",
  },
];

/* -------------------------------------------------------------------------- */
/* Statuts de moderation                                                       */
/* -------------------------------------------------------------------------- */

export type ContentStatus = "pending" | "approved" | "rejected";

export const STATUS_LABEL: Record<ContentStatus, string> = {
  pending: "En attente",
  approved: "Publié",
  rejected: "Refusé",
};

/* -------------------------------------------------------------------------- */
/* Ressources                                                                  */
/* -------------------------------------------------------------------------- */

export type ResourceKind = "pdf" | "video" | "image" | "link" | "doc";

export const RESOURCE_KIND_LABEL: Record<ResourceKind, string> = {
  pdf: "PDF",
  video: "Vidéo",
  image: "Image",
  link: "Lien",
  doc: "Document",
};

export type VoteChoice = "oui" | "non";

/* -------------------------------------------------------------------------- */
/* Chiffres de reference (sources visibles sur le site)                        */
/* -------------------------------------------------------------------------- */

export const SOURCES = {
  rts: {
    label: "RTS Info, juillet 2026",
    url: "https://www.rts.ch/info/sante/2026/article/physiotherapie-la-future-tarification-divise-profondement-la-branche-29297730.html",
  },
  campagne: {
    label: "jesuisphysio.wordpress.com",
    url: "https://jesuisphysio.wordpress.com/soutenir-jesuisphysio/",
  },
} as const;
