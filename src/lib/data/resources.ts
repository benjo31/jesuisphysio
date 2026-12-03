import "server-only";

import { createClient } from "@/lib/supabase/server";
import { presentTopics, resolveTopics } from "@/lib/topics";
import type { Resource, ResourceWithTopics, Topic } from "@/lib/types";

export async function listTopics(): Promise<Topic[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("topics")
    .select("*")
    .order("sort", { ascending: true })
    .order("name", { ascending: true });

  // Libelles, definitions et ordre des 13 thematiques communes (V3).
  return presentTopics((data ?? []) as unknown as Topic[]);
}

/** Index id -> Topic, pour resoudre les tableaux `topic_ids`. */
export async function topicsById(): Promise<Map<string, Topic>> {
  const topics = await listTopics();
  return new Map(topics.map((t) => [t.id, t]));
}

/** Attache les objets Topic resolus depuis `topic_ids`. */
export function withTopics(
  rows: Resource[],
  byId: Map<string, Topic>,
): ResourceWithTopics[] {
  return rows.map((r) => ({ ...r, topics: resolveTopics(r.topic_ids ?? [], byId) }));
}

export async function listResources(options?: {
  kind?: string;
  contentType?: string;
  limit?: number;
}): Promise<ResourceWithTopics[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("resources")
    .select("*")
    .eq("status", "approved")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(options?.limit ?? 60);

  if (options?.kind) query = query.eq("kind", options.kind);
  if (options?.contentType) query = query.eq("content_type", options.contentType);

  const { data } = await query;
  const rows = (data ?? []) as unknown as Resource[];
  return withTopics(rows, await topicsById());
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ressource publiee, par identifiant (page detail). */
export async function getResource(
  id: string,
): Promise<ResourceWithTopics | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (!data) return null;
  return withTopics([data as unknown as Resource], await topicsById())[0];
}

export async function listRecentResources(
  limit = 4,
): Promise<ResourceWithTopics[]> {
  return listResources({ limit });
}

export async function listMyResources(userId: string): Promise<Resource[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("author_id", userId)
    .order("created_at", { ascending: false });

  return (data ?? []) as unknown as Resource[];
}
