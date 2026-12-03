import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { PendingCounts, PublicStats } from "@/lib/types";

const EMPTY_PUBLIC: PublicStats = {
  debates: 0,
  votes: 0,
  arguments: 0,
  resources: 0,
  articles: 0,
};

export async function getPublicStats(): Promise<PublicStats> {
  const supabase = await createClient();
  if (!supabase) return EMPTY_PUBLIC;

  const [{ data }, { count: articles }] = await Promise.all([
    supabase.rpc("public_stats"),
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "approved"),
  ]);

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return { ...EMPTY_PUBLIC, articles: articles ?? 0 };

  return {
    debates: Number(row.debates ?? 0),
    votes: Number(row.votes ?? 0),
    arguments: Number(row.arguments ?? 0),
    resources: Number(row.resources ?? 0),
    articles: articles ?? 0,
  };
}

export async function getPendingCounts(): Promise<PendingCounts> {
  const empty: PendingCounts = {
    articles: 0,
    resources: 0,
    debates: 0,
    comments: 0,
    total: 0,
  };

  const supabase = await createClient();
  if (!supabase) return empty;

  const { data } = await supabase.rpc("pending_counts");
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return empty;

  const counts = {
    articles: Number(row.articles ?? 0),
    resources: Number(row.resources ?? 0),
    debates: Number(row.debates ?? 0),
    comments: Number(row.comments ?? 0),
  };

  return {
    ...counts,
    total:
      counts.articles + counts.resources + counts.debates + counts.comments,
  };
}
