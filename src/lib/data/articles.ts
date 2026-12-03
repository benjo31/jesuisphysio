import "server-only";

import { createClient } from "@/lib/supabase/server";
import { resolveTopics } from "@/lib/topics";
import { topicsById } from "@/lib/data/resources";
import type { Article, ArticleWithAuthor, Profile, Topic } from "@/lib/types";

const SELECT = "*, author:profiles!articles_author_id_fkey(*)";

type ArticleRow = Article & { author: Profile | null };

function withTopics(row: ArticleRow, byId: Map<string, Topic>): ArticleWithAuthor {
  return { ...row, topics: resolveTopics(row.topic_ids ?? [], byId) };
}

export async function listArticles(limit = 24): Promise<ArticleWithAuthor[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("articles")
    .select(SELECT)
    .eq("status", "approved")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  const rows = (data ?? []) as unknown as ArticleRow[];
  const byId = await topicsById();
  return rows.map((r) => withTopics(r, byId));
}

export async function getArticle(
  slug: string,
): Promise<ArticleWithAuthor | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("articles")
    .select(SELECT)
    .eq("slug", slug)
    .maybeSingle();

  if (!data) return null;
  return withTopics(data as unknown as ArticleRow, await topicsById());
}

export async function getArticleById(
  id: string,
): Promise<ArticleWithAuthor | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("articles")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;
  return withTopics(data as unknown as ArticleRow, await topicsById());
}

export async function listMyArticles(
  userId: string,
): Promise<ArticleWithAuthor[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("articles")
    .select(SELECT)
    .eq("author_id", userId)
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as unknown as ArticleRow[];
  const byId = await topicsById();
  return rows.map((r) => withTopics(r, byId));
}
