import type { Topic } from "@/lib/types";

/**
 * Les 13 thematiques communes (architecture fonctionnelle V3), dans l'ordre
 * officiel. Indexees par le slug deja present en base : les libelles et
 * definitions s'appliquent a l'affichage sans toucher aux donnees. La
 * migration de la base reprendra ces valeurs.
 */
export const COMMON_TOPICS: { slug: string; name: string; blurb: string }[] = [
  {
    slug: "organisation-des-associations",
    name: "Organisation et représentation",
    blurb:
      "Associations, instances, élections, régions, représentativité et évolutions organisationnelles.",
  },
  {
    slug: "vie-associative",
    name: "Vie associative",
    blurb: "Projets, événements, réseaux et engagement des membres.",
  },
  {
    slug: "promotion-de-la-profession",
    name: "Promotion de la profession",
    blurb:
      "Actions visant à valoriser et renforcer la visibilité de la physiothérapie.",
  },
  {
    slug: "conditions-d-exercice",
    name: "Conditions d’exercice",
    blurb:
      "Salaires, carrière, conditions de travail et évolution professionnelle.",
  },
  {
    slug: "formation",
    name: "Formation",
    blurb: "Formation initiale, spécialisée et continue.",
  },
  {
    slug: "recherche-et-innovation",
    name: "Recherche et innovation",
    blurb:
      "Recherche clinique, technologies, données de santé et innovation.",
  },
  {
    slug: "domaine-et-contexte-clinique",
    name: "Pratiques et contextes cliniques",
    blurb: "Spécialités, populations et milieux de pratique.",
  },
  {
    slug: "acces-et-parcours-de-soins",
    name: "Accès et parcours de soins",
    blurb:
      "Disponibilité, accessibilité, coordination et continuité des soins.",
  },
  {
    slug: "qualite-et-experience-patient",
    name: "Qualité, sécurité et expérience des patients",
    blurb: "Qualité, sécurité, satisfaction et participation des patients.",
  },
  {
    slug: "politique-de-sante",
    name: "Politique de santé",
    blurb:
      "Réformes, réglementations et place de la physiothérapie.",
  },
  {
    slug: "financement",
    name: "Financement et tarification",
    blurb: "Tarifs, remboursements, assurances et financement.",
  },
  {
    slug: "sante-publique",
    name: "Santé publique",
    blurb:
      "Prévention, vieillissement, activité physique et santé de la population.",
  },
  {
    slug: "durabilite-du-systeme",
    name: "Durabilité et transformation du système",
    blurb: "Coûts, efficience, numérisation et transformation du système.",
  },
];

const COMMON_BY_SLUG = new Map(
  COMMON_TOPICS.map((t, i) => [t.slug, { ...t, number: i + 1 }]),
);

/** Numero officiel (1 a 13) d'une thematique commune, sinon null. */
export function topicNumber(topic: Pick<Topic, "slug">): number | null {
  return COMMON_BY_SLUG.get(topic.slug)?.number ?? null;
}

/**
 * Applique libelles, definitions et ordre officiels aux thematiques lues en
 * base. Les thematiques communes passent en tete, dans l'ordre 1 a 13.
 */
export function presentTopics(topics: Topic[]): Topic[] {
  return topics
    .map((t) => {
      const common = COMMON_BY_SLUG.get(t.slug);
      return common
        ? { ...t, name: common.name, blurb: common.blurb, sort: common.number }
        : { ...t, sort: 1000 + (t.sort ?? 0) };
    })
    .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, "fr"));
}

/**
 * Liste plate : les 13 thematiques communes, puis, s'il en existe, les
 * anciennes etiquettes libres. Garde la forme « groupes » attendue par les
 * composants existants.
 */
export function groupTopics(
  topics: Topic[],
): { group: string; label: string; items: Topic[] }[] {
  const ordered = presentTopics(topics);
  const common = ordered.filter((t) => COMMON_BY_SLUG.has(t.slug));
  const others = ordered.filter((t) => !COMMON_BY_SLUG.has(t.slug));
  return [
    { group: "communes", label: "Thématiques communes", items: common },
    { group: "autres", label: "Autres étiquettes", items: others },
  ].filter((g) => g.items.length > 0);
}

/** Resout une liste d'ids en objets Topic (ids inconnus ignores). */
export function resolveTopics(ids: string[], byId: Map<string, Topic>): Topic[] {
  return ids.map((id) => byId.get(id)).filter((t): t is Topic => Boolean(t));
}
