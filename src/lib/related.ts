/**
 * Contenus apparentes (architecture V3, §10) : calcules a la volee a partir
 * des thematiques, sans relation manuelle. Ordre : thematique principale
 * commune, puis secondaire commune, puis date. Nombre de suggestions limite.
 *
 * Tant que la base stocke un tableau `topic_ids`, la 1re entree vaut
 * thematique principale et la 2e thematique secondaire.
 */

type Rankable = {
  id: string;
  topic_ids: string[] | null;
  published_at: string | null;
  created_at: string;
};

function score(source: string[], candidate: string[]): number {
  const [primary, secondary] = source;
  const [cPrimary, cSecondary] = candidate;
  let s = 0;
  if (primary && cPrimary === primary) s += 4;
  else if (primary && cSecondary === primary) s += 3;
  if (secondary && (cPrimary === secondary || cSecondary === secondary)) s += 1;
  return s;
}

export function related<T extends Rankable>(
  source: { id?: string; topic_ids: string[] | null },
  pool: T[],
  limit = 3,
): T[] {
  const topics = (source.topic_ids ?? []).slice(0, 2);
  if (topics.length === 0) return [];

  return pool
    .filter((item) => item.id !== source.id)
    .map((item) => ({
      item,
      s: score(topics, (item.topic_ids ?? []).slice(0, 2)),
      t: new Date(item.published_at ?? item.created_at).getTime(),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.t - a.t)
    .slice(0, limit)
    .map((x) => x.item);
}
