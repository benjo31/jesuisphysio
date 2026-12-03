import {
  THEME_GROUP_LABEL,
  THEME_GROUP_ORDER,
  type ThemeGroup,
} from "@/lib/constants";
import type { Topic } from "@/lib/types";

/** Regroupe les etiquettes par theme, dans l'ordre canonique, sans groupe vide. */
export function groupTopics(
  topics: Topic[],
): { group: ThemeGroup; label: string; items: Topic[] }[] {
  return THEME_GROUP_ORDER.map((group) => ({
    group,
    label: THEME_GROUP_LABEL[group],
    items: topics.filter((t) => t.theme_group === group),
  })).filter((g) => g.items.length > 0);
}

/** Resout une liste d'ids en objets Topic (ids inconnus ignores). */
export function resolveTopics(ids: string[], byId: Map<string, Topic>): Topic[] {
  return ids.map((id) => byId.get(id)).filter((t): t is Topic => Boolean(t));
}
